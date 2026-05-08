import { useState } from "react";

interface RandomAppProps {
  initialValue?: number | null;
}

export function RandomApp({ initialValue = null }: RandomAppProps) {
  const [value, setValue] = useState(initialValue);

  const fetchRandom = async () => {
    try {
      const response = await fetch("/api/random");
      const data = await response.json();
      setValue(data.value);
    } catch (error) {
      console.error(error);
    };
  };

  return (
    <div className="m-4 p-4 border-2 border-gray-300 rounded">
      <h2>React Random Component</h2>
      <p>
        ランダムな値:{" "}
        <strong>{value ?? "未取得"}</strong>
      </p>
      <button type="button" onClick={fetchRandom} className="mt-4 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 font-bold">
        ランダム値を取得
      </button>
    </div>
  );
}
