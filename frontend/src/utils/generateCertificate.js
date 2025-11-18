// certificateGenerator.js
import jsPDF from "jspdf";
import "jspdf-autotable";
import { blockNames } from "../constraints/blockNames";

export const generateCertificate = ({ user, exerciseCount, testCount, quizCount, badgesProgres, userDays }) => {
  const doc = new jsPDF({ filters: ["ASCIIHexEncode"] });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("Certyfikat NaukaCSS", 105, 30, null, null, "center");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(16);
  doc.text(`Certyfikat dla: ${user?.nazwa || "Anonimowy użytkownik"}`, 20, 50);
  doc.text(`Data wygenerowania: ${new Date().toLocaleDateString()}`, 20, 60);

  const currentBlockIndex = Math.floor(exerciseCount / 13);
  const currentBlockName = blockNames[currentBlockIndex] || "Nieznany blok";
  doc.text(`Aktualny blok: ${currentBlockName} [${currentBlockIndex + 1}]`, 20, 70);

  const completedBlocks = Object.values(badgesProgres).filter(
    (badge) => exerciseCount >= badge.activities
  );
  doc.text("Sfinalizowane bloki:", 20, 80);
  completedBlocks.forEach((badge, index) => {
    doc.text(`${blockNames[index]} [${index + 1}]`, 30, 90 + index * 10);
  });

  doc.text(`Dni regularnej nauki: ${userDays || 0}`, 20, 130);
  doc.autoTable({
    startY: 150,
    head: [["Rodzaj", "Liczba"]],
    body: [
      ["Lekcje teoretyczne", testCount],
      ["Lekcje praktyczne", exerciseCount],
      ["Testy", quizCount],
    ],
  });

  doc.save("certyfikat.pdf");
};
