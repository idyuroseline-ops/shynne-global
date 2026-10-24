/**
 * Cloudinary Media Service for SHYNNE
 * Supports production Cloudinary upload + seamless local testing fallback (desktop & mobile).
 */

interface CloudinaryUploadResult {
    url: string;
    publicId?: string;
    width?: number;
    height?: number;
    format?: string;
    isLocalFallback?: boolean;
}

export async function uploadScanImage(
    imageDataOrBase64: string,
    options: {
        userId?: string;
        tag?: 'front' | 'left' | 'right' | 'baseline';
        dayNumber?: number;
    } = {}
): Promise<CloudinaryUploadResult> {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    const cloudinaryUrl = process.env.CLOUDINARY_URL;

    const hasCloudinaryCredentials = Boolean(cloudinaryUrl || (cloudName && apiKey && apiSecret));

    // 1. Production / Configured Cloudinary Upload
    if (hasCloudinaryCredentials) {
        try {
            // Dynamically require to avoid crash if package is mid-install
            const cloudinaryModule = await import('cloudinary');
            const cloudinary = cloudinaryModule.v2;

            if (cloudinaryUrl) {
                cloudinary.config({ cloudinary_url: cloudinaryUrl });
            } else {
                cloudinary.config({
                    cloud_name: cloudName,
                    api_key: apiKey,
                    api_secret: apiSecret,
                    secure: true,
                });
            }

            const folder = `shynne/scans/${options.userId || 'anonymous'}`;
            const uploadRes = await cloudinary.uploader.upload(imageDataOrBase64, {
                folder,
                tags: ['shynne-skin-scan', options.tag || 'scan', `day-${options.dayNumber || 1}`],
                transformation: [
                    { quality: 'auto:good', fetch_format: 'webp' },
                ],
            });

            return {
                url: uploadRes.secure_url,
                publicId: uploadRes.public_id,
                width: uploadRes.width,
                height: uploadRes.height,
                format: uploadRes.format,
                isLocalFallback: false,
            };
        } catch (err) {
            console.warn('[CLOUDINARY_UPLOAD_NOTICE] Upload to Cloudinary failed, gracefully using local fallback for testing:', err);
        }
    }

    // 2. Local Testing Fallback (Desktop / Mobile testing mode)
    // Return the image data or a stable mock URL if already a URL or base64
    return {
        url: imageDataOrBase64.startsWith('http') || imageDataOrBase64.startsWith('/')
            ? imageDataOrBase64
            : imageDataOrBase64, // Keep base64 data URL for local canvas/ghost overlay
        publicId: `local_${Date.now()}_${options.tag || 'scan'}`,
        isLocalFallback: true,
    };
}
