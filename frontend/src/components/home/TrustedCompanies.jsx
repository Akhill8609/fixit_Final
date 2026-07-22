import { motion } from "framer-motion";

const companies = [
  "Google",
  "Microsoft",
  "Amazon",
  "Urban Company",
  "Flipkart",
  "Infosys",
];

function TrustedCompanies() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-8 text-center">

        <p className="text-gray-500 uppercase tracking-widest">
          Trusted by 10,000+ Homeowners
        </p>

        <h2 className="text-4xl font-bold mt-3">
          Trusted Companies & Partners
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 mt-14">
          {companies.map((company, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.08 }}
              className="bg-slate-100 rounded-2xl py-6 shadow-md hover:shadow-xl transition"
            >
              <h3 className="font-bold text-lg text-gray-700">
                {company}
              </h3>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default TrustedCompanies;