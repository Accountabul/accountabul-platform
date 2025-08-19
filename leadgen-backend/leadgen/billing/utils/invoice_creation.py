import os
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.enums import TA_LEFT, TA_RIGHT, TA_CENTER
from datetime import datetime

def generate_invoice(invoice_data, output_filename="Generated_Invoice.pdf"):
    """
    Generate an invoice PDF using data from a dictionary (e.g., from a POST API)
    
    Parameters:
    invoice_data (dict): Dictionary containing invoice data
    output_filename (str): Output PDF filename
    
    Returns:
    str: Path to the generated PDF file
    """
    # Extract data from dictionary
    vendor_name = invoice_data.get("vendor", {}).get("name", "Company Name")
    vendor_address = invoice_data.get("vendor", {}).get("address", "")
    vendor_contact = invoice_data.get("vendor", {}).get("contact", "")
    
    recipient_name = invoice_data.get("recipient", {}).get("name", "Client Name")
    recipient_address = invoice_data.get("recipient", {}).get("address", "")
    
    invoice_number = invoice_data.get("invoice_details", {}).get("number", "INV-0000")
    invoice_date = invoice_data.get("invoice_details", {}).get("date", "")
    due_date = invoice_data.get("invoice_details", {}).get("due_date", "")
    
    items = invoice_data.get("items", [])
    
    # Get the new taxes array instead of a single tax rate
    taxes = invoice_data.get("taxes", [])
    
    notes = invoice_data.get("notes", "")
    
    # Calculate subtotal
    subtotal = sum(item.get('quantity', 1) * item.get('unit_price', 0) for item in items)
    
    # Calculate total taxes
    tax_amount = 0
    for tax in taxes:
        tax_amount += tax.get('tax_amount', 0)
    
    # Calculate total
    total = subtotal + tax_amount
    
    # Page setup - use consistent margins
    page_width, page_height = letter
    margin = 50  # Consistent margin all around
    
    # Create document
    doc = SimpleDocTemplate(
        output_filename,
        pagesize=letter,
        rightMargin=margin,
        leftMargin=margin,
        topMargin=margin,
        bottomMargin=margin
    )
    
    # Available width for content
    content_width = page_width - 2 * margin
    
    # Container for the 'Flowable' objects
    elements = []
    
    # Styles
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(
        name='Address',
        fontSize=10,
        leading=12,
        spaceAfter=0,
        alignment=TA_LEFT
    ))
    styles.add(ParagraphStyle(
        name='Bold',
        fontSize=10,
        leading=12,
        fontName='Helvetica-Bold'
    ))
    styles.add(ParagraphStyle(
        name='Heading',
        fontSize=24,
        leading=28,
        fontName='Helvetica-Bold',
        alignment=TA_RIGHT  # RIGHT alignment
    ))
    styles.add(ParagraphStyle(
        name='Notes',
        fontSize=10,
        leading=12,
        fontName='Helvetica-Oblique'
    ))
    
    # Header with "INVOICE" title
    header_data = [
        ["", Paragraph("<b>INVOICE</b>", styles["Heading"])]
    ]
    
    header_data[0][0] = Paragraph(f"<b>{vendor_name}</b>", styles["Bold"])
    
    col_width = content_width / 2
    header_table = Table(header_data, colWidths=[col_width, col_width])
    header_table.setStyle(TableStyle([
        ('ALIGN', (1, 0), (1, 0), 'RIGHT'),
        ('ALIGN', (0, 0), (0, 0), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
    ]))
    elements.append(header_table)
    elements.append(Spacer(1, 20))
    
    # Address section with improved spacing and alignment
    address_data = [
        [Paragraph("<b>FROM:</b>", styles["Bold"]), Paragraph("<b>TO:</b>", styles["Bold"])],
        [
            Paragraph(f"<b>{vendor_name}</b><br/>" + 
                    (vendor_address.replace('\n', '<br/>') if vendor_address else '') + 
                    ('<br/>' + vendor_contact.replace('\n', '<br/>') if vendor_contact else ''), 
                    styles["Address"]),
            Paragraph(f"<b>{recipient_name}</b><br/>" + 
                     (recipient_address.replace('\n', '<br/>') if recipient_address else ''), 
                     styles["Address"])
        ]
    ]
    
    address_table = Table(address_data, colWidths=[col_width, col_width])
    address_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('ALIGN', (0, 0), (0, -1), 'LEFT'),  # Left align the FROM column
        ('ALIGN', (1, 0), (1, -1), 'LEFT'),  # Left align the TO column
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
        ('RIGHTPADDING', (0, 0), (0, -1), 20),  # Add padding between columns
        ('LEFTPADDING', (1, 0), (1, -1), 20),   # Add padding between columns
    ]))
    elements.append(address_table)
    elements.append(Spacer(1, 20))
    
    # Invoice details with improved alignment
    invoice_details = [
        ["INVOICE NUMBER:", invoice_number],
        ["INVOICE DATE:", invoice_date],
        ["DUE DATE:", due_date]
    ]
    
    # Use full width but align content to left
    invoice_details_table = Table(invoice_details, colWidths=[2*inch, content_width - 2*inch])
    invoice_details_table.setStyle(TableStyle([
        ('FONT', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONT', (1, 0), (1, -1), 'Helvetica'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('ALIGN', (0, 0), (0, -1), 'LEFT'),
        ('ALIGN', (1, 0), (1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    elements.append(invoice_details_table)
    elements.append(Spacer(1, 20))
    
    # Items table with improved alignment and consistency
    items_data = [
        ["Description", "Quantity", "Unit Price", "Amount"]
    ]
    
    for item in items:
        quantity = item.get('quantity', 1)
        unit_price = item.get('unit_price', 0)
        amount = quantity * unit_price
        items_data.append([
            item.get('description', ''),
            str(quantity),
            f"Rs.{unit_price:.2f}",
            f"Rs.{amount:.2f}"
        ])
    
    # Equal spacing or proportional widths for better appearance
    item_col_widths = [content_width * 0.4, content_width * 0.2, content_width * 0.2, content_width * 0.2]
    items_table = Table(items_data, colWidths=item_col_widths)
    items_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.lightgrey),
        ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('ALIGN', (0, 0), (0, -1), 'LEFT'),  # Left align descriptions
        ('ALIGN', (1, 0), (1, -1), 'CENTER'),  # Center align quantities
        ('ALIGN', (2, 0), (-1, -1), 'RIGHT'),  # Right align prices and amounts
        ('GRID', (0, 0), (-1, -1), 0.5, colors.black),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(items_table)
    elements.append(Spacer(1, 15))
    
    # Summary table with multiple taxes
    summary_data = [
        ["Subtotal:", f"Rs.{subtotal:.2f}"]
    ]
    
    # Add each tax as a separate line
    for tax in taxes:
        tax_name = tax.get('tax_name', 'Tax')
        tax_amount_value = tax.get('tax_amount', 0)
        summary_data.append([f"{tax_name}:", f"Rs.{tax_amount_value:.2f}"])
    
    # Add total
    summary_data.append(["Total:", f"Rs.{total:.2f}"])
    
    # Create a 2-column table with proper alignment
    summary_table = Table(summary_data, colWidths=[1.5*inch, 1.5*inch])
    summary_table.setStyle(TableStyle([
        ('FONT', (0, -1), (-1, -1), 'Helvetica-Bold'),  # Bold the "Total" row
        ('ALIGN', (0, 0), (0, -1), 'LEFT'),  # Left align labels
        ('ALIGN', (1, 0), (1, -1), 'RIGHT'),  # Right align amounts
        ('LINEABOVE', (0, -1), (-1, -1), 1, colors.black),  # Line above Total
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    
    # Position the summary table on the right with proper alignment
    summary_wrapper = Table([[None, summary_table]], colWidths=[content_width - 3*inch, 3*inch])
    summary_wrapper.setStyle(TableStyle([
        ('ALIGN', (1, 0), (1, 0), 'RIGHT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (1, 0), (1, 0), 0),  # Remove padding on the right column
        ('RIGHTPADDING', (1, 0), (1, 0), 0),  # Remove padding on the right column
    ]))
    elements.append(summary_wrapper)
    
    # Notes with improved spacing
    if notes:
        elements.append(Spacer(1, 30))
        elements.append(Paragraph("<b>Notes:</b>", styles["Bold"]))
        elements.append(Spacer(1, 6))
        elements.append(Paragraph(notes, styles["Notes"]))
    
    # Footer with improved alignment
    elements.append(Spacer(1, 40))
    current_year = datetime.now().year
    footer_text = f"Thank you for your business!<br/> {current_year} {vendor_name}. All rights reserved."
    footer = Paragraph(footer_text, ParagraphStyle(
        name='Footer',
        parent=styles['Normal'],
        alignment=TA_CENTER
    ))
    elements.append(footer)
    
    # Build the document
    doc.build(elements)
    
    return output_filename


# Example of how to use this with data from an API
if __name__ == "__main__":
    # This is a sample dictionary structure that might come from a POST API
    sample_data = {
        "vendor": {
            "name": "TechSolutions Inc.",
            "address": "123 Tech Street\nSilicon Valley, CA 94043",
            "contact": "sales@techsolutions.com\n+1 (555) 123-4567"
        },
        "recipient": {
            "name": "Acme Corporation",
            "address": "789 Business Ave\nNew York, NY 10001"
        },
        "invoice_details": {
            "number": "INV-2025-0001",
            "date": "2025-02-26",
            "due_date": "2025-03-28"
        },
        "items": [
            {
                "description": "Website Development",
                "quantity": 1,
                "unit_price": 1500.00
            },
            {
                "description": "SEO Optimization",
                "quantity": 5,
                "unit_price": 100.00
            },
            {
                "description": "Content Creation",
                "quantity": 10,
                "unit_price": 75.00
            }
        ],
        "taxes": [
            {
                "tax_name": "VAT (10%)",
                "tax_amount": 225.00
            },
            {
                "tax_name": "City Tax (2%)",
                "tax_amount": 45.00
            }
        ],
        "notes": "Payment due within 30 days. Please make checks payable to TechSolutions Inc."
    }
    
    # Generate invoice using dictionary data
    invoice_path = generate_invoice(sample_data, "API_Invoice5.pdf")
    print(f"Invoice generated from dictionary data: {invoice_path}")
