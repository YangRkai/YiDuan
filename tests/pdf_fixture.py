"""Original test material only: never distribute the commercial book in CI."""
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, NameObject


def make_book(path):
    writer = PdfWriter()
    for number in range(1, 442):
        page = writer.add_blank_page(width=540, height=800)
        stream = DecodedStreamObject()
        stream.set_data(f'q 0.2 0.3 0.4 rg {number % 100} 20 80 40 re f Q\n% fixture page {number}\n'.encode())
        page[NameObject('/Contents')] = writer._add_object(stream)
    with path.open('wb') as output:
        writer.write(output)
    return path
