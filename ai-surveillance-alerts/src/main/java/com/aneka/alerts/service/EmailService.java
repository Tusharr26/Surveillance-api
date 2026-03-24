package com.aneka.alerts.service;

import com.aneka.alerts.entity.Alert;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;

    @Value("${app.alert.email.to:admin@example.com}")
    private String toEmail;

    public void sendAlertEmail(Alert alert) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(toEmail);
            helper.setSubject("🚨 AI Surveillance Alert: " + alert.getEventType() + " Detected!");
            
            String color = alert.getConfidence() >= 0.8 ? "#ef4444" : (alert.getConfidence() >= 0.5 ? "#f59e0b" : "#22c55e");
            String confidencePercent = String.format("%.1f", alert.getConfidence() * 100);
            String timestamp = alert.getTimestamp().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));

            String htmlBody = """
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                </head>
                <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6; padding: 20px; margin: 0;">
                    <table width="100%%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                        <tr>
                            <td style="background-color: %s; color: white; padding: 20px; text-align: center;">
                                <h2 style="margin: 0; font-size: 24px;">🚨 AI Event Detected</h2>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 30px; color: #374151;">
                                <p style="font-size: 16px; line-height: 1.5; margin-top: 0;">An automated AI surveillance module has flagged a new critical event requiring your attention.</p>
                                
                                <div style="border: 1px solid #e5e7eb; border-radius: 6px; padding: 20px; background-color: #f9fafb; margin-top: 25px;">
                                    <table width="100%%" border="0" cellspacing="0" cellpadding="10">
                                        <tr>
                                            <td style="font-weight: 600; color: #6b7280; border-bottom: 1px solid #e5e7eb;">Alert ID:</td>
                                            <td style="font-weight: 700; color: #111827; border-bottom: 1px solid #e5e7eb; text-align: right;">#%d</td>
                                        </tr>
                                        <tr>
                                            <td style="font-weight: 600; color: #6b7280; border-bottom: 1px solid #e5e7eb;">Camera Area:</td>
                                            <td style="font-weight: 700; color: #111827; border-bottom: 1px solid #e5e7eb; text-align: right;">%s</td>
                                        </tr>
                                        <tr>
                                            <td style="font-weight: 600; color: #6b7280; border-bottom: 1px solid #e5e7eb;">Event Classification:</td>
                                            <td style="font-weight: 700; color: %s; border-bottom: 1px solid #e5e7eb; text-align: right;">%s</td>
                                        </tr>
                                        <tr>
                                            <td style="font-weight: 600; color: #6b7280; border-bottom: 1px solid #e5e7eb;">AI Confidence Level:</td>
                                            <td style="font-weight: 700; color: #111827; border-bottom: 1px solid #e5e7eb; text-align: right;">%s%%</td>
                                        </tr>
                                        <tr>
                                            <td style="font-weight: 600; color: #6b7280;">Timestamp (Local):</td>
                                            <td style="font-weight: 700; color: #111827; text-align: right;">%s</td>
                                        </tr>
                                    </table>
                                </div>
                                
                                <p style="margin-top: 30px; font-size: 14px; text-align: center; color: #6b7280;">Please log into the Interactive Web Dashboard to review live tracking data or update the alert status logs.</p>
                            </td>
                        </tr>
                        <tr>
                            <td style="background-color: #f3f4f6; padding: 15px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb;">
                                &copy; 2026 AI Surveillance Platform. Automated Alert System.
                            </td>
                        </tr>
                    </table>
                </body>
                </html>
                """.formatted(color, alert.getId(), alert.getCameraId(), color, alert.getEventType(), confidencePercent, timestamp);
            
            helper.setText(htmlBody, true); // Set parameter true explicitly indicating HTML formatting
            mailSender.send(message);
            log.info("HTML Alert email sent successfully to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send HTML alert email: {}", e.getMessage());
        }
    }
}
