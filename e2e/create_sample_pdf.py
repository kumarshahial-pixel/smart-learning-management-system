# Minimal valid PDF generator using pure Python (no extra dependencies)
content_stream = b"""BT
/F1 14 Tf
50 750 Td
(Machine Learning and Random Forest Study Notes) Tj
0 -28 Td
/F1 11 Tf
(Supervised learning maps labeled input features to known target outputs.) Tj
0 -20 Td
(Random Forest Regression builds an ensemble of decision trees using bagging.) Tj
0 -20 Td
(Averaging predictions across multiple trees reduces variance and overfitting.) Tj
0 -20 Td
(Gradient descent iteratively minimizes the Mean Squared Error loss function.) Tj
0 -20 Td
(Cross-validation splits data into folds to evaluate generalization accuracy.) Tj
ET
"""

objects = []
objects.append(b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n")
objects.append(b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n")
objects.append(b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n")
objects.append(f"4 0 obj\n<< /Length {len(content_stream)} >>\nstream\n".encode() + content_stream + b"endstream\nendobj\n")
objects.append(b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n")

pdf = bytearray(b"%PDF-1.4\n")
offsets = []
for obj in objects:
    offsets.append(len(pdf))
    pdf.extend(obj)

xref_pos = len(pdf)
pdf.extend(f"xref\n0 {len(objects)+1}\n0000000000 65535 f \n".encode())
for off in offsets:
    pdf.extend(f"{off:010d} 00000 n \n".encode())
pdf.extend(f"trailer\n<< /Size {len(objects)+1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode())

with open("sample-ml-notes.pdf", "wb") as f:
    f.write(pdf)
print("Generated sample-ml-notes.pdf successfully.")
