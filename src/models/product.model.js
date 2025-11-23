import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';


const productSchema = new mongoose.Schema({
title: { type: String, required: true, trim: true },
description: { type: String, default: '' },
price: { type: Number, required: true, min: 0 },
category: { type: String, index: true },
status: { type: Boolean, default: true, index: true }, // disponibilidad
stock: { type: Number, default: 0, min: 0 },
thumbnail: { type: String, default: '' }
}, { timestamps: true });


productSchema.plugin(mongoosePaginate);


export const ProductModel = mongoose.model('Product', productSchema);