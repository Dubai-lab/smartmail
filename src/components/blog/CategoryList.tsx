import { Link } from 'react-router-dom';
import type { Category } from '../../services/blog';

interface CategoryListProps {
  categories: Category[];
}

const CategoryList = ({ categories }: CategoryListProps) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Categories</h3>
      <div className="space-y-2">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/blog/category/${category.slug}`}
            className="block text-gray-700 hover:text-blue-600 transition-colors"
          >
            <div className="flex justify-between items-center">
              <span>{category.name}</span>
              <span className="text-sm text-gray-500">({category._count.posts})</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoryList;
