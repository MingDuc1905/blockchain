import os
import shutil
import docx
import pptx

def replace_in_paragraph(paragraph, replacements):
    for old_text, new_text in replacements.items():
        if old_text in paragraph.text:
            # First try direct run replacement to preserve font/style
            replaced = False
            for run in paragraph.runs:
                if old_text in run.text:
                    run.text = run.text.replace(old_text, new_text)
                    replaced = True
            if not replaced:
                # Text spans multiple runs, replace paragraph text
                paragraph.text = paragraph.text.replace(old_text, new_text)

def update_docx(file_path):
    doc = docx.Document(file_path)
    replacements = {
        "0xce2A4698BAcc6F108574B303cA5a633a5AF66B9C": "0x3aDc03271FeAb484c84598874aB08DeEec89dEF4",
        "0xce2A4698...6B9C": "0x3aDc0327...dEF4",
        "0xce2A4698…6B9C": "0x3aDc0327…dEF4",
        "0x87Fa1D5c91a1B798944A395Ff6fdEabfa62b867A": "0xD6B34Fc801a7Cd7ebe4CB20Cc7d3550DCB21553F",
        "0x87Fa1D5c…867A": "0xD6B34Fc8…553F",
    }

    modified_count = 0
    for p in doc.paragraphs:
        orig = p.text
        replace_in_paragraph(p, replacements)
        if p.text != orig:
            modified_count += 1

    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    orig = p.text
                    replace_in_paragraph(p, replacements)
                    if p.text != orig:
                        modified_count += 1

    doc.save(file_path)
    print(f"Updated docx {file_path}: {modified_count} occurrences replaced.")

def update_pptx(file_path):
    prs = pptx.Presentation(file_path)
    replacements = {
        "0xce2A4698...6B9C": "0x3aDc0327...dEF4",
        "0xce2A4698…6B9C": "0x3aDc0327…dEF4",
        "0xce2A4698BAcc6F108574B303cA5a633a5AF66B9C": "0x3aDc03271FeAb484c84598874aB08DeEec89dEF4",
        "0x87Fa1D5c91a1B798944A395Ff6fdEabfa62b867A": "0xD6B34Fc801a7Cd7ebe4CB20Cc7d3550DCB21553F",
    }
    modified_count = 0
    for slide in prs.slides:
        for shape in slide.shapes:
            if shape.has_text_frame:
                for p in shape.text_frame.paragraphs:
                    for old_text, new_text in replacements.items():
                        if old_text in p.text:
                            for run in p.runs:
                                if old_text in run.text:
                                    run.text = run.text.replace(old_text, new_text)
                            if old_text in p.text:
                                p.text = p.text.replace(old_text, new_text)
                            modified_count += 1
            if shape.has_table:
                for row in shape.table.rows:
                    for cell in row.cells:
                        for p in cell.text_frame.paragraphs:
                            for old_text, new_text in replacements.items():
                                if old_text in p.text:
                                    p.text = p.text.replace(old_text, new_text)
                                    modified_count += 1

    prs.save(file_path)
    print(f"Updated pptx {file_path}: {modified_count} occurrences replaced.")

if __name__ == "__main__":
    docx_paths = [
        "LT/tài liệu/docs/De_Tai_4_blockchain.docx",
        "LT/slides/De_Tai_4_blockchain.docx"
    ]
    pptx_paths = [
        "LT/slides/TaxChain_Blockchain_Slide.pptx",
        "LT/tài liệu/TaxChain_Blockchain_Slide.pptx"
    ]

    for p in docx_paths:
        if os.path.exists(p):
            update_docx(p)
            
    for p in pptx_paths:
        if os.path.exists(p):
            update_pptx(p)

    # Ensure copies in docs/ and slides/ as well
    os.makedirs("docs", exist_ok=True)
    os.makedirs("slides", exist_ok=True)
    shutil.copy("LT/tài liệu/docs/De_Tai_4_blockchain.docx", "docs/De_Tai_4_blockchain.docx")
    shutil.copy("LT/slides/TaxChain_Blockchain_Slide.pptx", "slides/TaxChain_Blockchain_Slide.pptx")
    print("Copied updated files to docs/ and slides/")
