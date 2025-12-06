<?php

namespace Modules\POS\app\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Pagination\Paginator;
use Inertia\Inertia;
use Modules\Accounts\app\Models\Account;
use Modules\Customer\app\Http\Services\AreaService;
use Modules\Customer\app\Http\Services\UserGroupService;
use Modules\Customer\app\Models\Vehicle;
use Modules\Order\app\Services\OrderService;
use Modules\POS\app\Models\CartHold;
use Modules\Product\app\Models\Category;
use Modules\Product\app\Models\Product;
use Modules\Product\app\Services\BrandService;
use Modules\Product\app\Services\ProductService;
use Modules\Sales\app\Services\SaleService;
use Modules\Service\app\Services\ServicesService;

class POSInertiaController extends Controller
{
    protected $productService;
    protected $orderService;
    protected $brandService;

    public function __construct(
        private UserGroupService $userGroup,
        ProductService $productService,
        OrderService $orderService,
        BrandService $brandService,
        private AreaService $areaService,
        private Vehicle $vehicle,
        private SaleService $saleService,
        private ServicesService $services
    ) {
        $this->middleware('auth:admin');
        $this->productService = $productService;
        $this->orderService = $orderService;
        $this->brandService = $brandService;
    }

    /**
     * Display POS page using Inertia React
     */
    public function index(Request $request)
    {
        checkAdminHasPermissionAndThrowException('pos.view');

        Paginator::useBootstrap();

        $products = Product::with(['unit', 'unitSale', 'unitPurchase'])
            ->where('status', 1)
            ->whereHas('category', function ($query) {
                $query->where('status', 1);
            })
            ->orderBy('stock', 'desc');

        if ($request->category_id) {
            $products = $products->where('category_id', $request->category_id);
        }

        if ($request->brand_id) {
            $products = $products->where('brand_id', $request->brand_id);
        }

        if ($request->name) {
            $products = $products->where(function ($query) use ($request) {
                $query->where('name', 'LIKE', '%' . $request->name . '%')
                      ->orWhere('sku', 'LIKE', '%' . $request->name . '%')
                      ->orWhere('barcode', 'LIKE', '%' . $request->name . '%');
            });
        }

        $products = $products->paginate(15)->withQueryString();

        $categories = Category::where('status', 1)->get();
        $brands = $this->brandService->getActiveBrands();
        $customers = User::orderBy('name', 'asc')->where('status', 1)->get();

        $cart_contents = session('POSCART') ?? [];
        $accounts = Account::with('bank')->get();
        $groups = $this->userGroup->getUserGroup()->where('type', 'customer')->where('status', 1)->get();
        $areaList = $this->areaService->getArea()->get();
        $vehicles = $this->vehicle->get();

        $services = $this->services->all()->where('status', 1)->paginate(15);
        $serviceCategories = $this->services->getCategories();
        $cart_holds = CartHold::where('status', 'hold')->orderBy('id', 'desc')->get();

        return Inertia::render('POS/Index', [
            'products' => $products,
            'categories' => $categories,
            'customers' => $customers,
            'cart_contents' => $cart_contents,
            'brands' => $brands,
            'groups' => $groups,
            'accounts' => $accounts,
            'areaList' => $areaList,
            'vehicles' => $vehicles,
            'services' => $services,
            'cart_holds' => $cart_holds,
            'serviceCategories' => $serviceCategories,
            'currency_icon' => currency_icon(),
            'routes' => [
                'dashboard' => route('admin.dashboard'),
                'load_products' => route('admin.load-products'),
                'load_products_list' => route('admin.load-products-list'),
                'add_to_cart' => route('admin.add-to-cart'),
                'cart_quantity_update' => route('admin.cart-quantity-update'),
                'cart_price_update' => route('admin.cart-price-update'),
                'remove_cart_item' => url('admin/pos/remove-cart-item'),
                'modal_cart_clear' => route('admin.modal-cart-clear'),
                'place_order' => route('admin.place-order'),
                'create_new_customer' => route('admin.create-new-customer'),
                'cart_source_update' => route('admin.cart.source.update'),
                'cart_hold' => route('admin.cart.hold'),
                'cart_hold_delete' => url('admin/cart-hold/delete'),
                'cart_hold_edit' => url('admin/cart-hold/edit'),
                'customer_single' => url('admin/customer/single'),
                'product_wishlist' => url('admin/product/wishlist/:id'),
                'service_wishlist' => url('admin/service/wishlist/:id'),
                'product_search' => route('admin.pos.product-search'),
            ],
        ]);
    }

    /**
     * Search products for live search dropdown
     */
    public function searchProducts(Request $request)
    {
        $search = $request->get('q', '');

        if (strlen($search) < 1) {
            return response()->json([]);
        }

        $products = Product::with(['unit', 'unitSale', 'unitPurchase'])
            ->where('status', 1)
            ->whereHas('category', function ($query) {
                $query->where('status', 1);
            })
            ->where(function ($query) use ($search) {
                $query->where('name', 'LIKE', '%' . $search . '%')
                      ->orWhere('sku', 'LIKE', '%' . $search . '%')
                      ->orWhere('barcode', 'LIKE', '%' . $search . '%');
            })
            ->orderByRaw('CAST(stock AS SIGNED) DESC')
            ->limit(15)
            ->get()
            ->map(function ($product) {
                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'sku' => $product->sku,
                    'barcode' => $product->barcode,
                    'stock' => $product->total_stock,
                    'price' => $product->current_price,
                    'image' => $product->singleImage,
                    'has_variant' => $product->has_variant,
                    'unit' => $product->unit?->name,
                    'unit_sale' => $product->unitSale?->name,
                    'unit_purchase' => $product->unitPurchase?->name,
                    'unit_id' => $product->unit_id,
                    'unit_sale_id' => $product->unit_sale_id,
                    'unit_purchase_id' => $product->unit_purchase_id,
                ];
            });

        return response()->json($products);
    }
}
