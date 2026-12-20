const names = [
  "Ananya Sharma", "Meera Nair", "Aditi Rao", "Ishita Sen",
  "Kavya Reddy", "Simran Kaur", "Riya Kapoor", "Diya Shah",
  "Sneha Iyer", "Zoya Khan", "Nandini Das", "Neha Kulkarni",
  "Aarohi Joshi", "Priya Menon", "Tanvi Desai", "Shruti Mishra",
];

export function demoBorrower(exclude) {
  const pool = names.filter(name => name !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}
