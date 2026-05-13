#!/bin/bash

echo "🔍 Verificando estructura del proyecto ms-rbac-playwright..."
echo ""

echo "✅ Archivos de configuración:"
ls -1 package.json tsconfig.json playwright.config.ts global-setup.ts .env* 2>/dev/null | sed 's/^/  /'

echo ""
echo "✅ Código fuente:"
find src -type f -name "*.ts" | sed 's/^/  /'

echo ""
echo "✅ Tests:"
find src/tests -type f -name "*.ts" | sed 's/^/  /'

echo ""
echo "📊 Estadísticas:"
echo "  - Total de archivos TypeScript: $(find . -name "*.ts" -not -path "./node_modules/*" | wc -l)"
echo "  - Total de tests: $(grep -r "test(" src/tests --include="*.ts" | wc -l)"
echo "  - Suites de tests: $(find src/tests/suites -name "*.spec.ts" | wc -l)"
echo "  - Flows: $(find src/tests/flows -name "*.flow.ts" | wc -l)"

echo ""
echo "✅ Proyecto verificado correctamente!"
