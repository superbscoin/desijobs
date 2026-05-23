"use server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createClient } from "@/lib/supabase/server";

// Initialize S3 Client targeting Cloudflare R2 endpoint
const s3Client = new S3Client({
  region: "auto",
  endpoint: process.env.CF_R2_ENDPOINT || "https://placeholder-endpoint.r2.cloudflarestorage.com",
  credentials: {
    accessKeyId: process.env.CF_R2_ACCESS_KEY_ID || "placeholder-id",
    secretAccessKey: process.env.CF_R2_SECRET_ACCESS_KEY || "placeholder-secret",
  },
});

const BUCKET_NAME = process.env.CF_R2_BUCKET_NAME || "desijobs-uploads";
const PUBLIC_URL = process.env.NEXT_PUBLIC_CF_R2_PUBLIC_URL || "https://pub-placeholder.r2.dev";

interface PresignedUrlResponse {
  uploadUrl: string;
  publicUrl: string;
  key: string;
}

/**
 * Server Action to generate a presigned PUT URL for R2 client-side uploads.
 * This keeps high bandwidth file transfers completely off the server.
 */
export async function getPresignedUploadUrl(
  filename: string,
  contentType: string,
  folder: "resumes" | "logos" | "certificates" = "resumes"
): Promise<PresignedUrlResponse> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    throw new Error("Unauthorized upload request.");
  }

  // Validate file types and size parameters
  const fileExt = filename.split(".").pop()?.toLowerCase();
  if (folder === "resumes") {
    const allowed = ["pdf", "doc", "docx"];
    if (!fileExt || !allowed.includes(fileExt)) {
      throw new Error("Invalid resume file format. Allowed formats: PDF, DOC, DOCX.");
    }
  } else if (folder === "logos") {
    const allowed = ["jpg", "jpeg", "png", "webp"];
    if (!fileExt || !allowed.includes(fileExt)) {
      throw new Error("Invalid logo image format. Allowed formats: JPG, JPEG, PNG, WEBP.");
    }
  } else if (folder === "certificates") {
    const allowed = ["pdf", "jpg", "jpeg", "png"];
    if (!fileExt || !allowed.includes(fileExt)) {
      throw new Error("Invalid certificate file format. Allowed formats: PDF, JPG, JPEG, PNG.");
    }
  }

  // Create clean safe key path
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, "_");
  const key = `${folder}/${session.user.id}-${Date.now()}-${sanitizedFilename}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });

  // Expire in 5 minutes (300 seconds)
  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 });
  const publicUrl = `${PUBLIC_URL}/${key}`;

  return {
    uploadUrl,
    publicUrl,
    key,
  };
}

/**
 * Once the client finishes direct R2 uploading, they trigger this Server Action
 * to register the resume details inside their Supabase seeker profile record.
 */
export async function registerUploadedResume(
  userId: string,
  resumeUrl: string,
  resumeFilename: string
) {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session || session.user.id !== userId) {
    throw new Error("Unauthorized");
  }

  const { error } = await supabase
    .from("seeker_profiles")
    .update({
      resume_url: resumeUrl,
      resume_filename: resumeFilename,
      last_active: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) {
    throw new Error(`Failed to registry resume document: ${error.message}`);
  }

  return { success: true };
}

/**
 * Registers an uploaded company/recruiter logo.
 */
export async function registerUploadedLogo(
  userId: string,
  logoUrl: string
) {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session || session.user.id !== userId) {
    throw new Error("Unauthorized");
  }

  const { error } = await supabase
    .from("companies")
    .update({
      logo_url: logoUrl,
    })
    .eq("id", userId);

  if (error) {
    throw new Error(`Failed to registry company logo: ${error.message}`);
  }

  return { success: true };
}
