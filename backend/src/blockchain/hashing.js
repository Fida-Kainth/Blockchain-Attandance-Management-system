import crypto from "crypto";

export const calculateHash = ({
  index,
  timestamp,
  transactions,
  previousHash,
  nonce,
}) => {
  const data = JSON.stringify(transactions || []);
  return crypto
    .createHash("sha256")
    .update(`${index}${timestamp}${previousHash}${nonce}${data}`)
    .digest("hex");
};
