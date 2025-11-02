/**
 * PDF Export Utility for Itinerary
 * Uses browser print functionality to generate PDF
 */

export interface ItineraryDay {
  day: number;
  date: string;
  title?: string;
  activities: {
    time: string;
    activity: string;
    description: string;
  }[];
}

export const exportItineraryToPDF = (
  itinerary: ItineraryDay[],
  tripDetails: {
    origin: string;
    destination: string;
    startDate: string;
    endDate: string;
    travelers: number;
  }
) => {
  // Create a new window for PDF generation
  const printWindow = window.open('', '', 'width=800,height=600');
  
  if (!printWindow) {
    alert('Please allow popups to download PDF');
    return;
  }

  // Generate HTML content for PDF
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Travel Itinerary - ${tripDetails.origin} to ${tripDetails.destination}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          padding: 40px;
          line-height: 1.6;
          color: #333;
        }
        
        .header {
          text-align: center;
          margin-bottom: 40px;
          padding-bottom: 20px;
          border-bottom: 3px solid #3b82f6;
        }
        
        .header h1 {
          color: #1e40af;
          font-size: 32px;
          margin-bottom: 10px;
        }
        
        .trip-info {
          background: #f3f4f6;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 30px;
        }
        
        .trip-info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 15px;
        }
        
        .info-item {
          display: flex;
          gap: 8px;
        }
        
        .info-label {
          font-weight: 600;
          color: #1e40af;
        }
        
        .day-section {
          margin-bottom: 40px;
          page-break-inside: avoid;
        }
        
        .day-header {
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          color: white;
          padding: 15px 20px;
          border-radius: 8px;
          margin-bottom: 20px;
        }
        
        .day-title {
          font-size: 24px;
          font-weight: 600;
          margin-bottom: 5px;
        }
        
        .day-date {
          opacity: 0.9;
          font-size: 14px;
        }
        
        .activity {
          margin-bottom: 20px;
          padding-left: 20px;
          border-left: 3px solid #3b82f6;
        }
        
        .activity-time {
          color: #6b7280;
          font-size: 14px;
          margin-bottom: 5px;
        }
        
        .activity-name {
          font-size: 18px;
          font-weight: 600;
          color: #1e40af;
          margin-bottom: 5px;
        }
        
        .activity-description {
          color: #4b5563;
          font-size: 14px;
        }
        
        .footer {
          margin-top: 50px;
          padding-top: 20px;
          border-top: 2px solid #e5e7eb;
          text-align: center;
          color: #6b7280;
          font-size: 12px;
        }
        
        @media print {
          body {
            padding: 20px;
          }
          
          .day-section {
            page-break-inside: avoid;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🗺️ Travel Itinerary</h1>
        <p>${tripDetails.origin} → ${tripDetails.destination}</p>
      </div>
      
      <div class="trip-info">
        <div class="trip-info-grid">
          <div class="info-item">
            <span class="info-label">From:</span>
            <span>${tripDetails.origin}</span>
          </div>
          <div class="info-item">
            <span class="info-label">To:</span>
            <span>${tripDetails.destination}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Start Date:</span>
            <span>${tripDetails.startDate}</span>
          </div>
          <div class="info-item">
            <span class="info-label">End Date:</span>
            <span>${tripDetails.endDate}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Travelers:</span>
            <span>${tripDetails.travelers} person(s)</span>
          </div>
          <div class="info-item">
            <span class="info-label">Duration:</span>
            <span>${itinerary.length} days</span>
          </div>
        </div>
      </div>
      
      ${itinerary.map(day => `
        <div class="day-section">
          <div class="day-header">
            <div class="day-title">${day.title || `Day ${day.day}`}</div>
            <div class="day-date">${day.date}</div>
          </div>
          
          ${day.activities.map(activity => `
            <div class="activity">
              <div class="activity-time">⏰ ${activity.time}</div>
              <div class="activity-name">${activity.activity}</div>
              <div class="activity-description">${activity.description}</div>
            </div>
          `).join('')}
        </div>
      `).join('')}
      
      <div class="footer">
        <p>Generated by AI Travel Planner | Powered by Vertex AI</p>
        <p>Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
      </div>
    </body>
    </html>
  `;

  // Write content to new window
  printWindow.document.write(htmlContent);
  printWindow.document.close();

  // Wait for content to load, then print
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print();
      // Close window after printing (user can cancel if they want)
      printWindow.onafterprint = () => {
        printWindow.close();
      };
    }, 250);
  };
};
