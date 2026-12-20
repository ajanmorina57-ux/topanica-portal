import "../src/lib/translation/database";
import { testTranslationProviderConnection } from "../src/lib/translation/index";

void (async () => {
  try {
    const result = await testTranslationProviderConnection();
    console.log(`Translation provider connection successful: ${result.provider}, model ${result.model}, ${result.endpoint}`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Provider connection test failed");
    process.exitCode = 1;
  }
})();
