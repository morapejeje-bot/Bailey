import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || './lib');

function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.d.ts'))) {
            fixFile(full);
        }
    }
}

function resolveSpec(file, spec) {
    const base = path.resolve(path.dirname(file), spec);
    const candidates = [
        base + '.js',
        path.join(base, 'index.js'),
        base + '.mjs',
        path.join(base, 'index.mjs'),
        base + '.cjs',
        path.join(base, 'index.cjs'),
        base + '.json',
        base + '.d.ts',
        path.join(base, 'index.d.ts')
    ];
    for (const c of candidates) {
        if (fs.existsSync(c) && fs.statSync(c).isFile()) {
            let rel = path.relative(path.dirname(file), c).replace(/\\/g, '/');
            if (!rel.startsWith('.')) rel = './' + rel;
            return rel;
        }
    }
    return null;
}

function fixFile(file) {
    let src = fs.readFileSync(file, 'utf8');
    const orig = src;
    src = src.replace(
        /(from\s+|import\s*\(\s*|import\s+|export\s+\*\s+from\s+)(['"])(\.\.?\/[^'"]+)\2/g,
        (m, prefix, quote, spec) => {
            if (/\.(js|mjs|cjs|json|node|ts)$/.test(spec)) return m;
            const fixed = resolveSpec(file, spec);
            if (!fixed) return m;
            return `${prefix}${quote}${fixed}${quote}`;
        }
    );
    if (src !== orig) {
        fs.writeFileSync(file, src, 'utf8');
        console.log('[FIXED]', path.relative(root, file));
    }
}

walk(root);
console.log('[DONE] Fix ESM imports:', root);
