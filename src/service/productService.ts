import { FilterQuery, QueryOptions, UpdateQuery } from 'mongoose';
import Product, { ProductDocument } from '../models/productModel';
import { databaseResponseTimeHistogram } from '../utils/metrics';

export type CreateProductInput = {
  user: ProductDocument['user'];
  title: string;
  description: string;
  price: number;
  imageUrl: string;
};

export async function createProduct(
  input: CreateProductInput
): Promise<ProductDocument> {
  const metricsLabels = { operation: 'createProduct', success: 'true' };

  const timer = databaseResponseTimeHistogram.startTimer();
  try {
    const result = await Product.create(input);
    timer({ ...metricsLabels, success: 'true' });
    return result;
  } catch (error) {
    timer({ ...metricsLabels, success: 'false' });
    throw error;
  }
}

export async function findProduct(
  query: FilterQuery<ProductDocument>,
  options: QueryOptions = { lean: true }
) {
  const metricsLabels = { operation: 'findProduct', success: 'true' };

  const timer = databaseResponseTimeHistogram.startTimer();
  try {
    const result = await Product.findOne(query, {}, options);
    timer({ ...metricsLabels, success: 'true' });
    return result;
  } catch (error) {
    const timer = databaseResponseTimeHistogram.startTimer();
    timer({ ...metricsLabels, success: 'false' });
    throw error;
  }
}

export async function findAndUpdateProduct(
  query: FilterQuery<ProductDocument>,
  update: UpdateQuery<ProductDocument>,
  options: QueryOptions
) {
  return Product.findOneAndUpdate(query, update, options);
}

export async function deleteProduct(query: FilterQuery<ProductDocument>) {
  return Product.deleteOne(query);
}
