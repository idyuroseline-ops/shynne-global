import { NextResponse } from 'next/server';
import { getAllIngestedProducts, saveIngestedProduct } from '@shynne/database';

export async function GET() {
    try {
        const products = await getAllIngestedProducts();
        return NextResponse.json({ success: true, data: products });
    } catch (err: any) {
        console.error('[API_PRODUCTS_GET_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to fetch products' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { brand, productName, bottleSize, activeIngredients, usageCadence, notes } = body;

        if (!productName || !bottleSize) {
            return NextResponse.json({ error: 'Product name and bottle size are required' }, { status: 400 });
        }

        const saved = await saveIngestedProduct({
            brand: brand || 'Custom / User Provided',
            productName,
            bottleSize,
            activeIngredients: activeIngredients || [],
            usageCadence: usageCadence || 'Both',
            notes,
        });

        return NextResponse.json({ success: true, data: saved });
    } catch (err: any) {
        console.error('[API_PRODUCTS_POST_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to save product' }, { status: 500 });
    }
}

