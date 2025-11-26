/**
 * Verifies that an imported route file exports a valid Express router function.
 * Logs a detailed error message if it doesn't.
 */

export const verifyRoute = (routeModule, routeName) => {
  if (
    typeof routeModule !== "function" &&
    typeof routeModule.default !== "function"
  ) {
    console.error(`🚨 Route import error in "${routeName}":
    Expected an Express router (function), but got: ${typeof routeModule}
    
    Possible causes:
    1️⃣ Missing "export default router" in ${routeName}.js
    2️⃣ Mixed require() / import syntax
    3️⃣ Wrong import statement (use "import router from './file.js';")

    Fix:
      -> In ${routeName}.js, make sure you have:
         export default router;
    `);

    throw new TypeError(`Invalid route export in "${routeName}"`);
  }

  console.log(`✅ Verified router: ${routeName}`);
  return typeof routeModule === "function" ? routeModule : routeModule.default;
};
