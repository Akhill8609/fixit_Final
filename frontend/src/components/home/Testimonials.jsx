import { motion } from "framer-motion";

const reviews = [
  {
    name: "Rahul Sharma",
    role: "Home Owner",
    text: "FixIt saved me hours. The AI detected the issue and I booked a plumber within minutes.",
  },
  {
    name: "Priya Verma",
    role: "Apartment Resident",
    text: "Super easy to use. Clean interface and trustworthy professionals.",
  },
  {
    name: "Aman Gupta",
    role: "Business Owner",
    text: "Amazing experience. Fast diagnosis and transparent pricing.",
  },
];

function Testimonials() {
  return (
    <section className="py-24 bg-slate-100">
      <div className="max-w-7xl mx-auto px-8">

        <h2 className="text-5xl font-bold text-center">
          What Our Users Say
        </h2>

        <p className="text-center text-gray-500 mt-4">
          Thousands of homeowners trust FixIt every day.
        </p>

        <div className="grid md:grid-cols-3 gap-8 mt-16">

          {reviews.map((review, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.03 }}
              className="bg-white p-8 rounded-3xl shadow-lg"
            >

              <p className="text-gray-600 italic">
                "{review.text}"
              </p>

              <div className="mt-6">
                <h3 className="font-bold text-xl">
                  {review.name}
                </h3>

                <p className="text-gray-500">
                  {review.role}
                </p>
              </div>

            </motion.div>
          ))}

        </div>

      </div>
    </section>
  );
}

export default Testimonials;