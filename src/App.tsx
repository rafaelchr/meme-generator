import { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";

const App = () => {
  // STATE
  const [topText, setTopText] = useState<string>("");
  const [bottomText, setBottomText] = useState<string>("");
  const [mode, setMode] = useState<"url" | "file">("file");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [preview, setPreview] = useState<string>("");
  const [isDownloading, setIsDownloading] = useState(false);

  // REF
  const memeRef = useRef<HTMLDivElement>(null);
  const blobUrlRef = useRef<string | null>(null);

  // SIDE EFFECT

  // reset image
  useEffect(() => {
    setImageFile(null);
    setImageUrl("");
    setPreview("");
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
  }, [mode]);

  // handling preview file
  useEffect(() => {
    if (mode !== "file") return;
    if (!imageFile) {
      setPreview("");
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    blobUrlRef.current = objectUrl;
    setPreview(objectUrl);

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageFile, mode]);

  // handling preview url
  useEffect(() => {
    if (mode !== "url" || !imageUrl) {
      setPreview("");
      return;
    }

    let cancelled = false;

    const loadImage = async () => {
      try {
        const res = await fetch(imageUrl, { mode: "cors" });
        if (!res.ok) throw new Error("Fetch failed");
        const blob = await res.blob();
        const o = URL.createObjectURL(blob);
        if (!cancelled) {
          blobUrlRef.current = o;
          setPreview(o);
        }
      } catch (error) {
        console.warn("Fallback to direct URL", error);
        setPreview(imageUrl);
      }
    };

    loadImage();

    return () => {
      cancelled = true;
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, [imageUrl, mode]);

  const waitForImagesLoaded = async (el: HTMLElement) => {
    const imgs = Array.from(el.querySelectorAll("img"));
    await Promise.all(
      imgs.map(
        (img) =>
          new Promise<void>((resolve, reject) => {
            if (img.complete) {
              if (img.naturalWidth) {
                resolve();
              } else {
                reject(new Error("Image failed"));
              }
            } else {
              img.onload = () => resolve();
              img.onerror = () => reject(new Error("Image failed"));
            }
          })
      )
    );
  };

  const handleDownload = async () => {
    if (!memeRef.current) return;
    setIsDownloading(true);
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      await waitForImagesLoaded(memeRef.current);

      const canvas = await html2canvas(memeRef.current, {
        useCORS: true,
        allowTaint: false,
        backgroundColor: null,
        scale: 1,
      });

      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = "meme.png";
      link.click();
    } catch (err) {
      console.error(err);
      alert(
        "Gagal render. Jika pakai URL eksternal, server mungkin tidak support CORS."
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex justify-center w-full">
      <div className="px-5 pb-5 md:pb-0 max-w-6xl w-full">
        <div className="text-4xl md:text-6xl text-white mt-3 md:mt-6">Meme Generator</div>
        <div className="bg-[oklch(97%_0.001_106.424)] grid md:grid-cols-2 gap-10 mt-3 md:mt-5 p-10 rounded-lg">
          <div className="w-full h-auto relative">
            {preview ? (
              <div ref={memeRef} className="inline-block relative w-full">
                <img
                  className="w-full rounded-lg shadow-xl border border-white"
                  src={preview}
                  alt="meme_image"
                />

                <p
                  className="absolute top anton-regular top-2 left-1/2 -translate-x-1/2 text-center text-5xl"
                  style={{
                    padding: "0",
                    maxWidth: "95%",
                  }}
                >
                  {topText == "" ? "Top Text" : topText}
                </p>

                <p
                  className="absolute anton-regular bottom-10 left-1/2 -translate-x-1/2 text-center text-5xl"
                  style={{
                    padding: "0",
                    maxWidth: "95%",
                  }}
                >
                  {bottomText == "" ? "Bottom Text" : bottomText}
                </p>
              </div>
            ) : (
              <div className="bg-gray-100 border border-white rounded-lg shadow-xl">
                <div className="text-center mt-4">No Meme Image</div>
                <div className="flex justify-center my-5">
                  <svg
                    width="100px"
                    height="100px"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
                    <g
                      id="SVGRepo_tracerCarrier"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    ></g>
                    <g id="SVGRepo_iconCarrier">
                      {" "}
                      <path
                        d="M14.2647 15.9377L12.5473 14.2346C11.758 13.4519 11.3633 13.0605 10.9089 12.9137C10.5092 12.7845 10.079 12.7845 9.67922 12.9137C9.22485 13.0605 8.83017 13.4519 8.04082 14.2346L4.04193 18.2622M14.2647 15.9377L14.606 15.5991C15.412 14.7999 15.8149 14.4003 16.2773 14.2545C16.6839 14.1262 17.1208 14.1312 17.5244 14.2688C17.9832 14.4253 18.3769 14.834 19.1642 15.6515L20 16.5001M14.2647 15.9377L18.22 19.9628M12 4H7.2C6.07989 4 5.51984 4 5.09202 4.21799C4.7157 4.40973 4.40973 4.71569 4.21799 5.09202C4 5.51984 4 6.0799 4 7.2V16.8C4 17.4466 4 17.9066 4.04193 18.2622M4.04193 18.2622C4.07264 18.5226 4.12583 18.7271 4.21799 18.908C4.40973 19.2843 4.7157 19.5903 5.09202 19.782C5.51984 20 6.07989 20 7.2 20H16.8C17.9201 20 18.4802 20 18.908 19.782C19.2843 19.5903 19.5903 19.2843 19.782 18.908C20 18.4802 20 17.9201 20 16.8V12M16 3L18.5 5.5M18.5 5.5L21 8M18.5 5.5L21 3M18.5 5.5L16 8"
                        stroke="#ababab"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      ></path>{" "}
                    </g>
                  </svg>
                </div>
              </div>
            )}
          </div>
          <div className="grid gap-4">
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="file"
                  checked={mode === "file"}
                  onChange={() => setMode("file")}
                />
                Upload File
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="url"
                  checked={mode === "url"}
                  onChange={() => setMode("url")}
                />
                Use Image URL
              </label>
            </div>

            {mode === "file" ? (
              <div className="w-full p-5 bg-white rounded-lg shadow-xl">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="image-file"
                >
                  Image File
                </label>
                <input
                  className="text-sm custom-input w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm transition duration-300 ease-in-out transform focus:-translate-y-1 focus:outline-blue-300 hover:shadow-lg hover:border-blue-300 bg-gray-100"
                  type="file"
                  id="image-file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                />
              </div>
            ) : (
              <div className="w-full p-5 bg-white rounded-lg shadow-xl">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="image-url"
                >
                  Image URL
                </label>
                <input
                  className="text-sm custom-input w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm transition duration-300 ease-in-out transform focus:-translate-y-1 focus:outline-blue-300 hover:shadow-lg hover:border-blue-300 bg-gray-100"
                  type="text"
                  id="image-url"
                  value={imageUrl}
                  placeholder="Enter url here"
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </div>
            )}

            <div className="w-full p-5 bg-white rounded-lg shadow-xl">
              <label
                className="block text-gray-700 text-sm font-bold mb-2"
                htmlFor="top-text"
              >
                Top Text
              </label>
              <input
                className="text-sm custom-input w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm transition duration-300 ease-in-out transform focus:-translate-y-1 focus:outline-blue-300 hover:shadow-lg hover:border-blue-300 bg-gray-100"
                placeholder="Enter text here"
                type="text"
                id="top-text"
                value={topText}
                onChange={(e) => setTopText(e.target.value)}
              />
            </div>
            <div className="w-full p-5 bg-white rounded-lg shadow-xl">
              <label
                className="block text-gray-700 text-sm font-bold mb-2"
                htmlFor="bottom-text"
              >
                Bottom Text
              </label>
              <input
                className="text-sm custom-input w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm transition duration-300 ease-in-out transform focus:-translate-y-1 focus:outline-blue-300 hover:shadow-lg hover:border-blue-300 bg-gray-100"
                placeholder="Enter text here"
                type="text"
                id="bottom-text"
                value={bottomText}
                onChange={(e) => setBottomText(e.target.value)}
              />
            </div>
            <div className="">
              <button
                onClick={handleDownload}
                disabled={isDownloading}
                className="bg-blue-300 shadow-xl w-full px-4 py-2 rounded-lg duration-300 ease-in-out hover:-translate-y-0.5 active:translate-y-1 active:bg-blue-400 active:shadow-xl/20"
              >
                {isDownloading ? "Downloading..." : "Download"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
