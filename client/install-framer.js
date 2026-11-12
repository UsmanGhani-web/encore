const { execSync } = require('child_process');
try {
  execSync('npm install framer-motion --save-exact', { stdio: 'inherit', shell: true, windowsHide: true });
  console.log('framer-motion installed successfully');
} catch (e) {
  console.error('Error:', e.message);
  process.exit(1);
}