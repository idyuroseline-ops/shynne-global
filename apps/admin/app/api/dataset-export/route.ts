import { NextResponse } from 'next/server';
import { getAllScans } from '@shynne/database';
import { CocoDatasetExport, YoloAnnotationItem } from '@shynne/types';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const format = searchParams.get('format') || 'coco';
        const verifiedOnly = searchParams.get('verifiedOnly') !== 'false';

        const allScans = await getAllScans();
        const targetScans = verifiedOnly ? allScans.filter((s) => s.humanVerified) : allScans;

        const categoriesMap: Record<string, number> = {
            hyperpigmentation: 1,
            lesion: 2,
            barrier_redness: 3,
        };

        const cocoData: CocoDatasetExport = {
            info: {
                description: 'SHYNNE Bio-Digital Skin Ground-Truth Training Dataset',
                version: '1.0',
                year: 2026,
                contributor: 'SHYNNE Dermatology & AI Vision Lab',
                date_created: new Date().toISOString(),
            },
            categories: [
                { id: 1, name: 'hyperpigmentation', supercategory: 'pigmentary_variance' },
                { id: 2, name: 'lesion', supercategory: 'inflammatory_comedone' },
                { id: 3, name: 'barrier_redness', supercategory: 'erythema_barrier_stress' },
            ],
            images: [],
            annotations: [],
        };

        const yoloData: YoloAnnotationItem[] = [];
        let annotationCounter = 1;

        targetScans.forEach((scan, index) => {
            const imageId = index + 1;
            const fileName = `shynne_scan_${scan._id}.jpg`;
            const width = 1024;
            const height = 1024;

            cocoData.images.push({
                id: imageId,
                file_name: fileName,
                width,
                height,
                date_captured: scan.createdAt,
                day_number: scan.dayNumber,
                user_id: scan.userId,
            });

            const yoloAnnotations: YoloAnnotationItem['annotations'] = [];

            const regions = scan.annotationOverrides?.regions || [
                ...(scan.qwenRawJson?.hyperpigmentation_regions || []),
                ...(scan.qwenRawJson?.active_lesions || []),
            ];

            regions.forEach((region) => {
                const categoryId = categoriesMap[region.type] || 1;
                const pxX = Math.round((region.x / 100) * width);
                const pxY = Math.round((region.y / 100) * height);
                const pxW = Math.round((region.width / 100) * width);
                const pxH = Math.round((region.height / 100) * height);

                cocoData.annotations.push({
                    id: annotationCounter++,
                    image_id: imageId,
                    category_id: categoryId,
                    bbox: [pxX, pxY, pxW, pxH],
                    area: pxW * pxH,
                    iscrowd: 0,
                    confidence: region.confidence || 0.95,
                    metadata: {
                        label: region.label,
                        severity: region.severity || 'moderate',
                        barrier_health_status: scan.annotationOverrides?.barrier_health_status || scan.barrierHealthStatus,
                    },
                });

                const xCenter = (region.x + region.width / 2) / 100;
                const yCenter = (region.y + region.height / 2) / 100;
                const normWidth = region.width / 100;
                const normHeight = region.height / 100;

                yoloAnnotations.push({
                    classId: categoryId - 1,
                    className: region.type,
                    xCenter: Number(xCenter.toFixed(4)),
                    yCenter: Number(yCenter.toFixed(4)),
                    width: Number(normWidth.toFixed(4)),
                    height: Number(normHeight.toFixed(4)),
                });
            });

            yoloData.push({
                imageFileName: fileName,
                imageUrl: scan.imageUrl,
                annotations: yoloAnnotations,
            });
        });

        if (format === 'yolo') {
            return new NextResponse(JSON.stringify(yoloData, null, 2), {
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Disposition': 'attachment; filename="shynne_yolo_dataset.json"',
                },
            });
        }

        return new NextResponse(JSON.stringify(cocoData, null, 2), {
            headers: {
                'Content-Type': 'application/json',
                'Content-Disposition': 'attachment; filename="shynne_coco_dataset.json"',
            },
        });
    } catch (err: any) {
        console.error('[API_DATASET_EXPORT_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to export dataset' }, { status: 500 });
    }
}

