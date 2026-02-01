
import { AIAnalysisResult, ForecastPoint, StockPrediction } from "../types";
import { jsPDF } from "jspdf";
import "jspdf-autotable";

// We use (doc as any) to access methods from the jspdf-autotable plugin 
// to avoid TypeScript augmentation issues in environments where jspdf types 
// are not correctly resolved as a module for augmentation.

/**
 * Exports the 7-day forecast data to a CSV file
 */
export const exportForecastToCSV = (forecast: ForecastPoint[]) => {
  if (!forecast || forecast.length === 0) return;

  const headers = ["Date", "Projected Revenue", "Projected Cost", "Expected Growth (%)"];
  const rows = forecast.map(f => [
    f.date,
    f.predictedRevenue.toFixed(2),
    f.predictedCost.toFixed(2),
    f.expectedGrowth.toFixed(2)
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map(row => row.join(","))
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  
  link.setAttribute("href", url);
  link.setAttribute("download", `Granite_Sales_Forecast_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Generates and downloads a comprehensive PDF report of the AI analysis
 */
export const exportAnalysisToPDF = (analysis: AIAnalysisResult, businessName: string = "GRANITE POS") => {
  const doc = new jsPDF();
  const timestamp = new Date().toLocaleString();

  // Header
  doc.setFillColor(15, 23, 42); // slate-950
  doc.rect(0, 0, 210, 40, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text(businessName, 14, 20);
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("STRATEGIC INTELLIGENCE REPORT", 14, 28);
  doc.text(`Generated: ${timestamp}`, 140, 28);

  let yPos = 50;

  // Executive Summary
  doc.setTextColor(79, 70, 229); // indigo-600
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("1. EXECUTIVE SUMMARY", 14, yPos);
  
  yPos += 8;
  doc.setTextColor(51, 65, 85); // slate-700
  doc.setFontSize(10);
  doc.setFont("helvetica", "italic");
  const summaryLines = doc.splitTextToSize(analysis.analyticSummary, 180);
  doc.text(summaryLines, 14, yPos);
  yPos += (summaryLines.length * 5) + 10;

  // Recommendations
  doc.setTextColor(79, 70, 229);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("2. STRATEGIC RECOMMENDATIONS", 14, yPos);
  
  yPos += 8;
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  analysis.recommendations.forEach((rec, idx) => {
    const recLines = doc.splitTextToSize(`${idx + 1}. ${rec}`, 180);
    doc.text(recLines, 14, yPos);
    yPos += (recLines.length * 5) + 2;
  });
  
  yPos += 10;

  // Stock Predictions Table
  if (analysis.stockPredictions.length > 0) {
    doc.setTextColor(79, 70, 229);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("3. LOGISTICS & STOCK WATCH", 14, yPos);
    
    // Use casting to 'any' for the autoTable method provided by the jspdf-autotable plugin
    (doc as any).autoTable({
      startY: yPos + 5,
      head: [["Product", "Days Until Out", "Urgency", "Recommended Reorder"]],
      body: analysis.stockPredictions.map((s: StockPrediction) => [
        s.productName,
        s.predictedDaysUntilOut,
        s.urgency,
        s.recommendedReorderQty
      ]),
      theme: "striped",
      headStyles: { fillColor: [79, 70, 229] }
    });
    
    yPos = (doc as any).lastAutoTable.finalY + 15;
  }

  // Sales Forecast Table
  if (analysis.salesForecast.length > 0) {
    if (yPos > 240) { doc.addPage(); yPos = 20; }
    
    doc.setTextColor(79, 70, 229);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("4. 7-DAY GROWTH PROJECTION", 14, yPos);
    
    // Use casting to 'any' for the autoTable method
    (doc as any).autoTable({
      startY: yPos + 5,
      head: [["Date", "Proj. Revenue", "Proj. Cost", "Exp. Growth"]],
      body: analysis.salesForecast.map((f: ForecastPoint) => [
        f.date,
        `$${f.predictedRevenue.toLocaleString()}`,
        `$${f.predictedCost.toLocaleString()}`,
        `${f.expectedGrowth}%`
      ]),
      theme: "grid",
      headStyles: { fillColor: [16, 185, 129] } // emerald-500
    });
  }

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(
      `Granite AI Intelligence Engine - Confidential Business Report - Page ${i} of ${pageCount}`,
      105,
      290,
      { align: "center" }
    );
  }

  doc.save(`Granite_Report_${new Date().toISOString().split('T')[0]}.pdf`);
};
