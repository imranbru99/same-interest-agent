import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#0c241c",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 16,
            height: 20,
            background: "#e4b12c",
            borderRadius: 3,
            color: "#1a2914",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            fontSize: 9,
            fontWeight: 700,
          }}
        >
          Si
        </div>
      </div>
    ),
    size,
  );
}
