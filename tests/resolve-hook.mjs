/**
 * Node uchun import qoidasi: loyiha fayllari Vite'dagidek kengaytmasiz import qilinadi
 * ("../i18n", "./db"). Node buni o'zi tushunmaydi — shu hook ".js" / "/index.js" ni qo'shib ko'radi.
 */
const SUFFIXES = [".js", ".jsx", "/index.js"];

export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    const relative = specifier.startsWith("./") || specifier.startsWith("../");
    if (!relative || !["ERR_MODULE_NOT_FOUND", "ERR_UNSUPPORTED_DIR_IMPORT"].includes(error?.code)) throw error;
    for (const suffix of SUFFIXES) {
      try {
        return await nextResolve(specifier + suffix, context);
      } catch {
        // keyingi variantni sinab ko'ramiz
      }
    }
    throw error;
  }
}
