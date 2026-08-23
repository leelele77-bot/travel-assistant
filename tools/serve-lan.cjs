// ============ 手机访问专用服务器 ============
// 让同一 WiFi 下的手机访问电脑上的软件（临时试用方式，无需任何账号）
// 双击「手机访问.bat」运行，手机浏览器打开窗口里显示的地址即可
// 注意：这种方式不能安装到桌面、不能离线；正式使用请部署 GitHub Pages
// 说明：本项目 package.json 声明了 ES 模块（浏览器代码用），
//       Node 服务器脚本用 .cjs 后缀强制按 CommonJS 处理。

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = 8080;
const ROOT = path.join(__dirname, '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

http.createServer(function (req, res) {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(ROOT, p));
  // 安全检查：只允许访问项目文件夹内的文件
  if (!file.startsWith(ROOT)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  fs.readFile(file, function (err, data) {
    if (err) { res.writeHead(404); res.end('Not Found'); return; }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, '0.0.0.0', function () {
  console.log('================================================');
  console.log('  旅行助手（手机访问版）已启动');
  console.log('  请在手机浏览器输入下面任意一个地址：');
  const nets = os.networkInterfaces();
  Object.keys(nets).forEach(function (name) {
    nets[name].forEach(function (n) {
      if (n.family === 'IPv4' && !n.internal) {
        console.log('  http://' + n.address + ':' + PORT + '/');
      }
    });
  });
  console.log('  提示：手机和电脑必须连接同一个 WiFi');
  console.log('  关闭本窗口 = 停止服务');
  console.log('================================================');
});
