export async function meow(req, res, next) {
  return res.status(200).json({ message: "ALAHU AKBAR" });
}

export async function boom(req, res, next) {
  return res.status(200).json({ message: "Boom" });
}
