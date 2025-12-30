export function Footer() {
  return (
    <footer className="border-t bg-gray-50 py-8 mt-16">
      <div className="container mx-auto px-4">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
          <p className="text-sm text-yellow-800">
            <strong>Medical Disclaimer:</strong> HealthNav is an informational
            tool only and does not provide medical advice, diagnosis, or
            treatment. Always consult a qualified healthcare professional for
            medical concerns. In case of emergency, call 911 immediately.
          </p>
        </div>
        <p className="text-center text-sm text-gray-600">
          © 2024 HealthNav. HIPAA-compliant healthcare navigation.
        </p>
      </div>
    </footer>
  );
}
