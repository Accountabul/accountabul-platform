import { motion } from 'framer-motion';
import { Building2, Users, Ruler, Trophy } from 'lucide-react';

export function StatsSection() {
  const stats = [
    {
      label: 'Landmark Projects',
      value: '250+',
      icon: Building2,
      description: 'Iconic structures built'
    },
    {
      label: 'Design Excellence',
      value: '35+',
      icon: Trophy,
      description: 'International awards'
    },
    {
      label: 'Project Scale',
      value: '5M+',
      icon: Ruler,
      description: 'Square feet designed'
    },
    {
      label: 'Client Trust',
      value: '98%',
      icon: Users,
      description: 'Satisfaction rate'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { 
      opacity: 0,
      y: 20,
      scale: 0.95
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const iconVariants = {
    hidden: { scale: 0, rotate: -45 },
    visible: { 
      scale: 1, 
      rotate: 0,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 15
      }
    }
  };

  return (
    <motion.div 
      className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
    >
      {stats.map((stat) => (
        <motion.div
          key={stat.label}
          variants={itemVariants}
          className="group relative overflow-hidden rounded-xl bg-white p-6 shadow-lg hover:shadow-xl transition-shadow duration-300"
          whileHover={{ y: -5, transition: { duration: 0.2 } }}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full -mr-12 -mt-12 opacity-50 group-hover:scale-150 transition-transform duration-500" />
          
          <motion.div 
            className="relative mb-4 inline-block bg-blue-100 p-3 rounded-lg"
            variants={iconVariants}
          >
            <stat.icon className="w-6 h-6 text-blue-600" />
          </motion.div>

          <motion.div 
            className="relative space-y-2"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
              {stat.value}
            </div>
            <div className="text-sm font-semibold text-gray-900 uppercase tracking-wider">
              {stat.label}
            </div>
            <div className="text-sm text-gray-500">
              {stat.description}
            </div>
          </motion.div>

          <div className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-blue-600 to-blue-400 w-0 group-hover:w-full transition-all duration-300" />
        </motion.div>
      ))}
    </motion.div>
  );
}