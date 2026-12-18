#!/bin/bash
set -e

echo "========================================="
echo "  RSTAC Assistant — Démarrage"
echo "========================================="

# Couleurs
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "\n${BLUE}[1/4] Vérification des prérequis...${NC}"
command -v node >/dev/null 2>&1 && echo "✓ Node.js $(node -v)" || { echo "✗ Node.js manquant"; exit 1; }
command -v npm >/dev/null 2>&1 && echo "✓ npm $(npm -v)" || { echo "✗ npm manquant"; exit 1; }
command -v docker >/dev/null 2>&1 && echo "✓ Docker disponible" || echo "⚠ Docker manquant — PostgreSQL requis manuellement"

echo -e "\n${BLUE}[2/4] Démarrage de PostgreSQL via Docker...${NC}"
if command -v docker >/dev/null 2>&1; then
  docker compose up -d postgres
  echo "✓ PostgreSQL démarré sur le port 5432"
  sleep 3
else
  echo -e "${YELLOW}⚠ Assurez-vous que PostgreSQL tourne sur localhost:5432${NC}"
  echo "  Base: rstac_db | User: rstac | Password: rstac_dev_2024"
fi

echo -e "\n${BLUE}[3/4] Installation des dépendances backend...${NC}"
cd backend
[ -f .env ] || cp .env.example .env
npm install
echo "✓ Dépendances backend installées"

echo -e "\n${BLUE}[4/4] Installation des dépendances frontend...${NC}"
cd ../frontend
npm install
echo "✓ Dépendances frontend installées"

echo -e "\n${GREEN}========================================="
echo "  RSTAC prêt à démarrer !"
echo "=========================================${NC}"
echo ""
echo "Pour démarrer le backend :"
echo -e "  ${YELLOW}cd backend && npm run start:dev${NC}"
echo ""
echo "Pour démarrer le frontend (dans un autre terminal) :"
echo -e "  ${YELLOW}cd frontend && npm run dev${NC}"
echo ""
echo "URLs :"
echo "  Frontend : http://localhost:3000"
echo "  Backend  : http://localhost:3001"
echo "  API Docs : http://localhost:3001/api/docs"
echo ""
echo -e "${YELLOW}⚠ N'oubliez pas d'ajouter votre clé Anthropic dans backend/.env${NC}"
echo "  ANTHROPIC_API_KEY=your_key_here"
