#!/usr/bin/env node
// Offline, read-only check. Never prints PEM content or contacts Alipay.
import { readFile } from 'node:fs/promises';
import { createHash, createPrivateKey, createPublicKey, sign, verify } from 'node:crypto';

const usage = `node scripts/check-alipay-keys.mjs --private-key PATH --alipay-public-key PATH
  [--app-public-key PATH] [--key-type PKCS8|PKCS1]
Checks RSA2 keys locally; does not prove that Alipay registered these keys.`;

async function main() {
  const argv = process.argv.slice(2);
  if (argv.length === 1 && argv[0] === '--help') {
    console.log(usage);
    return;
  }
  const allowed = new Set(['--private-key', '--alipay-public-key', '--app-public-key', '--key-type']);
  const options = {};
  for (let i = 0; i < argv.length; i += 2) {
    const name = argv[i];
    const value = argv[i + 1];
    if (!allowed.has(name) || !value || value.startsWith('--') || options[name]) {
      throw new Error('参数无效。运行 --help 查看用法。');
    }
    options[name] = value;
  }
  if (!options['--private-key'] || !options['--alipay-public-key']) {
    throw new Error('缺少 --private-key 或 --alipay-public-key。');
  }
  if (options['--key-type'] && !['PKCS8', 'PKCS1'].includes(options['--key-type'])) {
    throw new Error('--key-type 只支持 PKCS8 或 PKCS1。');
  }
  async function loadPem(path, label) {
    let original;
    try { original = await readFile(path, 'utf8'); }
    catch { throw new Error(`${label}文件无法读取。`); }
    return { pem: original.trim(), boundaryWhitespace: original !== original.trim(), bom: original.startsWith('\uFEFF') };
  }
  function parseKey(pem, privateKey, label) {
    if (!privateKey && !/^-----BEGIN (?:RSA )?PUBLIC KEY-----/.test(pem)) {
      throw new Error(`${label}必须是公钥 PEM，不能使用私钥或证书文件。`);
    }
    let key;
    try { key = privateKey ? createPrivateKey(pem) : createPublicKey(pem); }
    catch { throw new Error(`${label}不是可解析的未加密 PEM 密钥。`); }
    if (key.asymmetricKeyType !== 'rsa' || key.asymmetricKeyDetails.modulusLength < 2048) {
      throw new Error(`${label}必须是至少 2048 位的普通 RSA 密钥。`);
    }
    return key;
  }
  const privateFile = await loadPem(options['--private-key'], '应用私钥');
  const actualKeyType = privateFile.pem.startsWith('-----BEGIN RSA PRIVATE KEY-----') ? 'PKCS1'
    : privateFile.pem.startsWith('-----BEGIN PRIVATE KEY-----') ? 'PKCS8' : null;
  if (!actualKeyType) throw new Error('应用私钥必须是未加密的 PKCS1 或 PKCS8 PEM。');
  if (options['--key-type'] && options['--key-type'] !== actualKeyType) {
    throw new Error(`KEY_TYPE 与私钥格式不符；文件格式为 ${actualKeyType}。`);
  }
  const privateKey = parseKey(privateFile.pem, true, '应用私钥');
  const appPublicKey = createPublicKey(privateKey);
  const alipayFile = await loadPem(options['--alipay-public-key'], '支付宝公钥');
  const alipayPublicKey = parseKey(alipayFile.pem, false, '支付宝公钥');
  const der = key => key.export({ type: 'spki', format: 'der' });
  const fingerprint = key => createHash('sha256').update(der(key)).digest('hex');
  if (der(appPublicKey).equals(der(alipayPublicKey))) {
    throw new Error('支付宝公钥与应用公钥相同，疑似把应用公钥误填为支付宝公钥。');
  }
  let appPublicKeyMatches = null;
  if (options['--app-public-key']) {
    const appFile = await loadPem(options['--app-public-key'], '应用公钥');
    const supplied = parseKey(appFile.pem, false, '应用公钥');
    appPublicKeyMatches = der(appPublicKey).equals(der(supplied));
    if (!appPublicKeyMatches) throw new Error('应用公钥与应用私钥不匹配。');
  }
  const message = Buffer.from('alipay-local-rsa2-preflight-v1', 'utf8');
  const signature = sign('RSA-SHA256', message, privateKey);
  if (!verify('RSA-SHA256', message, appPublicKey, signature)) {
    throw new Error('本地 RSA2 签名验签失败。');
  }
  console.log(JSON.stringify({
    ok: true,
    scope: 'offline-key-check-only',
    keyType: actualKeyType,
    rsaBits: privateKey.asymmetricKeyDetails.modulusLength,
    appPublicKeyMatches,
    rsa2RoundTrip: true,
    appPublicKeySha256: fingerprint(appPublicKey),
    alipayPublicKeySha256: fingerprint(alipayPublicKey),
    boundaryWhitespace: { privateKey: privateFile.boundaryWhitespace, alipayPublicKey: alipayFile.boundaryWhitespace },
    utf8Bom: { privateKey: privateFile.bom, alipayPublicKey: alipayFile.bom },
    note: 'SDK 读入时使用 trim()。此检查不证明支付宝公钥来源、网页登记状态、应用上线、产品权限或真实到账。'
  }, null, 2));
}

main().catch(error => {
  console.error(JSON.stringify({ ok: false, error: error.message }));
  process.exitCode = 1;
});
