// CSS files are bundled into the functions as text (esbuild `text` loader).
declare module '*.css' {
  const content: string;
  export default content;
}
