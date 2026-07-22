import { motion } from "framer-motion";
import { FaCamera, FaRobot, FaUserCheck } from "react-icons/fa";

const steps = [
  {
    icon: <FaCamera className="text-5xl text-blue-600" />,
    title: "Upload Image",
    description: "Upload a photo of the issue.",
  },
  {
    icon: <FaRobot className="text-5xl text-cyan-600" />,
    title: "AI Diagnosis",
    description: "AI identifies the problem instantly.",
  },
  {
    icon: <FaUserCheck className="text-5xl text-green-600" />,
    title: "Book Technician",
    description: "Book a trusted professional in one click.",
  },
];

function HowItWorks() {
  return (
    <section id="how" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-8">

        <h2 className="text-5xl font-bold text-center">
          How FixIt Works
        </h2>

        <div className="grid md:grid-cols-3 gap-8 mt-16">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -10 }}
              className="bg-slate-50 rounded-3xl shadow-lg p-8 text-center"
            >
              <div className="flex justify-center">
                {step.icon}
              </div>

              <h3 className="text-2xl font-bold mt-6">
                {step.title}
              </h3>

              <p className="text-gray-500 mt-4">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default HowItWorks;