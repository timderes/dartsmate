import Resizer from "react-image-file-resizer";
import { DEFAULT_AVATAR_HEIGHT, DEFAULT_AVATAR_WIDTH } from "./constants";

type AvatarOutputFormat = "JPEG" | "PNG" | "WEBP";

type ResizeImageProps = {
  file: Blob;
  height?: number;
  outputFormat?: AvatarOutputFormat;
  quality?: number;
  rotation?: number;
  width?: number;
};
/**
 * Resizes an avatar image to the specified dimensions.
 * Rejects when the file is not a readable image.
 */
const resizeAvatarImage = ({
  file,
  height,
  outputFormat = "WEBP",
  quality = 70,
  rotation = 0,
  width,
}: ResizeImageProps): Promise<string> => {
  return new Promise((resolve, reject) => {
    const resize = () =>
      Resizer.imageFileResizer(
        file,
        height ?? DEFAULT_AVATAR_HEIGHT, // New height
        width ?? DEFAULT_AVATAR_WIDTH, // New width
        outputFormat,
        quality,
        rotation,
        (uri) => {
          if (typeof uri === "string") {
            resolve(uri);
          } else {
            reject(new Error("Failed to resize image"));
          }
        },
        "base64",
      );

    // The resizer never reports broken files, so make sure the file is a
    // decodable image first.
    const objectUrl = URL.createObjectURL(file);
    const probe = new Image();
    probe.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("The file is not a readable image"));
    };
    probe.onload = () => {
      URL.revokeObjectURL(objectUrl);
      try {
        resize();
      } catch (error) {
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    };
    probe.src = objectUrl;
  });
};

export default resizeAvatarImage;
