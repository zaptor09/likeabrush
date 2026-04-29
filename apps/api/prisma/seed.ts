/**
 * Seed de démonstration
 * Crée un commerçant démo avec une roue préconfigurée et une carte TapX
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Démarrage du seed...");

  // Supprimer les données existantes pour idempotence
  await prisma.client.deleteMany();
  await prisma.tapX.deleteMany();
  await prisma.wheel.deleteMany();
  await prisma.user.deleteMany({ where: { email: "demo@tapx.io" } });

  const hashedPassword = await bcrypt.hash("Demo1234!", 10);

  const user = await prisma.user.create({
    data: {
      email: "demo@tapx.io",
      password: hashedPassword,
      companyName: "Boulangerie Demo",
      lang: "fr",
    },
  });

  console.log(`✅ Utilisateur créé : ${user.email}`);

  // Créer la roue avec des lots pré-remplis
  await prisma.wheel.create({
    data: {
      userId: user.id,
      googlePlaceId: null,
      primaryColor: "#FF6B35",
      secondaryColor: "#4ECDC4",
      bgColor: "#F7F7F7",
      lots: [
        {
          name: "Café offert",
          chance: 30,
          mailText:
            "Félicitations ! Présentez cet email pour recevoir votre café offert.",
          color: "#FF6B35",
        },
        {
          name: "Croissant offert",
          chance: 25,
          mailText:
            "Bravo ! Vous gagnez un croissant offert à présenter en caisse.",
          color: "#4ECDC4",
        },
        {
          name: "-10% sur votre prochaine commande",
          chance: 20,
          mailText:
            "Super ! Bénéficiez de 10% de réduction sur votre prochaine commande.",
          color: "#FFE66D",
        },
        {
          name: "Éclair au chocolat",
          chance: 15,
          mailText: "Quelle chance ! Un éclair au chocolat vous attend en boutique.",
          color: "#A8DADC",
        },
        {
          name: "Tarte du jour",
          chance: 10,
          mailText:
            "Incroyable ! Venez chercher votre part de tarte du jour gratuitement.",
          color: "#F4A261",
        },
      ],
    },
  });

  console.log("✅ Roue créée avec 5 lots");

  // Créer une carte TapX de démo
  const tapx = await prisma.tapX.create({
    data: {
      label: "Carte NFC Entrée",
      userId: user.id,
    },
  });

  console.log(`✅ Carte TapX créée : ${tapx.id}`);
  console.log("\n🎉 Seed terminé !");
  console.log("   Email    : demo@tapx.io");
  console.log("   Password : Demo1234!");
  console.log(`   TapX ID  : ${tapx.id}`);
  console.log(
    `   Page jeu : http://localhost:5173/play/${tapx.id}`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
