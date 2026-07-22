const faqs = [
  {
    q: "How does AI diagnosis work?",
    a: "Upload an image and our AI analyzes the issue to recommend the right technician.",
  },
  {
    q: "Are technicians verified?",
    a: "Yes, every technician is verified before joining the platform.",
  },
  {
    q: "Can I cancel a booking?",
    a: "Yes, bookings can be cancelled before the technician is dispatched.",
  },
];

function FAQ() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-5xl mx-auto px-8">
        <h2 className="text-5xl font-bold text-center">
          Frequently Asked Questions
        </h2>

        <div className="mt-16 space-y-6">
          {faqs.map((item, index) => (
            <div
              key={index}
              className="border rounded-2xl p-6 shadow-sm"
            >
              <h3 className="font-bold text-xl">
                {item.q}
              </h3>

              <p className="text-gray-600 mt-3">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FAQ;