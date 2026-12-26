(function (root) {
  const groups = [
    ['image', 'file-image', 'png jpg jpeg gif webp bmp ico avif tif tiff heic'],
    ['audio', 'file-audio', 'wav mp3 ogg oga flac aac m4a opus wma aiff mid midi'],
    ['video', 'file-video', 'mp4 webm mov mkv avi m4v wmv mpg mpeg'],
    ['pdf', 'file-scan', 'pdf'],
    ['document', 'file-type', 'doc docx odt rtf pages'],
    ['spreadsheet', 'file-spreadsheet', 'xls xlsx xlsm ods csv tsv numbers'],
    ['presentation', 'presentation', 'ppt pptx odp key'],
    ['archive', 'file-archive', 'zip rar 7z tar gz bz2 xz zst cab iso'],
    ['markdown', 'file-pen-line', 'md markdown mdx'],
    ['json', 'file-json', 'json jsonl ipynb'],
    ['config', 'file-cog', 'yaml yml toml ini conf config env properties editorconfig'],
    ['script', 'file-terminal', 'ps1 sh bash zsh bat cmd'],
    ['code', 'file-code-2', 'js mjs cjs jsx ts tsx py rb go rs java c cpp h hpp cs sql html htm css scss less xml svg vue svelte swift kt lua r'],
    ['application', 'package', 'exe msi msix appx apk app dmg deb rpm'],
    ['font', 'type', 'ttf otf woff woff2 eot'],
    ['shortcut', 'link', 'lnk url desktop webloc'],
    ['database', 'database', 'db sqlite sqlite3 mdb accdb'],
    ['model', 'file-box', 'gguf ggml onnx safetensors pt pth ckpt h5 stl obj glb gltf fbx blend'],
    ['text', 'file-text', 'txt log nfo license readme']
  ];
  const extensions = new Map(groups.flatMap(([kind, icon, names]) => names.split(' ').map(ext => [ext, { kind, icon }])));
  function classifyFile(name, directory = false, link = false) {
    if (link) return { kind: 'link', icon: 'file-symlink' };
    if (directory) return { kind: 'folder', icon: 'folder' };
    const base = String(name).split(/[\\/]/).at(-1).toLowerCase(), ext = base.includes('.') ? base.split('.').at(-1) : base;
    return extensions.get(ext) || { kind: 'file', icon: 'file' };
  }
  if (typeof module !== 'undefined') module.exports = { classifyFile };
  else root.classifyFile = classifyFile;
})(typeof window === 'undefined' ? globalThis : window);
