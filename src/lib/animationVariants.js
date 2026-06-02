export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

export const fadeInUp = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
  show: { opacity: 1, y: 0 },
};

export const fadeInY20 = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};
