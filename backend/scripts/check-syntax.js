const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const rootDir = path.join(__dirname, '..', 'src');

const collectJsFiles = (dirPath) => {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      files.push(...collectJsFiles(fullPath));
      continue;
    }

    if (entry.isFile() && fullPath.endsWith('.js')) {
      files.push(fullPath);
    }
  }

  return files;
};

const files = collectJsFiles(rootDir);
let hasError = false;

for (const filePath of files) {
  const result = spawnSync(process.execPath, ['--check', filePath], {
    stdio: 'pipe',
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    hasError = true;
    process.stderr.write(`\n❌ Syntax error in ${filePath}\n`);
    if (result.stderr) {
      process.stderr.write(`${result.stderr}\n`);
    }
  }
}

if (hasError) {
  process.exit(1);
}

console.log(`✅ Syntax check passed for ${files.length} backend files`);
