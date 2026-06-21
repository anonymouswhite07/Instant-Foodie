import { useEffect, useState } from "react";

export function useUpdateCheck() {
  const [isChecking] = useState(false);
  const [isUpdateAvailable] = useState(false);

  return { isChecking, isUpdateAvailable };
}
