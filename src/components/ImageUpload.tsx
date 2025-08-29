"use client";

import { UploadDropzone } from "@/lib/uploadthing";
import { XIcon } from "lucide-react";
import Image from "next/image";

interface ImageUploadProps {
  onChange: (url: string) => void;
  value: string;
  endpoint: "postImage";
}

function ImageUpload({ endpoint, onChange, value }: ImageUploadProps) {
  console.log("ImageUpload rendered with value:", value);

  if (value) {
    return (
      <div className="relative size-20">
        <Image 
          src={value} 
          alt="Upload" 
          className="rounded-full size-20 object-cover border-2 border-gray-200"
          width={80}
          height={80}
        />
        <button
          onClick={() => {
            console.log("Removing image");
            onChange("");
          }}
          className="absolute -top-1 -right-1 p-1 bg-red-500 rounded-full shadow-sm hover:bg-red-600"
          type="button"
        >
          <XIcon className="h-3 w-3 text-white" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm">
      <UploadDropzone
        endpoint={endpoint}
        onClientUploadComplete={(res) => {
          console.log("Upload completed:", res);
          if (res && res[0]) {
            console.log("Setting image URL:", res[0].url);
            onChange(res[0].url);
          } else {
            console.log("No file URL received");
          }
        }}
        onUploadError={(error: Error) => {
          console.error("Upload error:", error);
        }}
        onUploadBegin={(name) => {
          console.log("Upload began for file:", name);
        }}
        onDrop={(acceptedFiles) => {
          console.log("Files dropped:", acceptedFiles);
        }}
        config={{
          mode: "auto"
        }}
        appearance={{
          container: "w-full h-20 border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400 transition-colors",
          uploadIcon: "text-gray-400 w-6 h-6",
          label: "text-xs text-gray-600",
          allowedContent: "text-xs text-gray-500 hidden",
          button: "text-xs px-3 py-1"
        }}
      />
    </div>
  );
}

export default ImageUpload;