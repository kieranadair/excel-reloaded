import ctypes
from ctypes.util import find_library
from functools import lru_cache


@lru_cache(maxsize=1)
def libraries():
    svg_library = ctypes.CDLL(find_library('rsvg-2') or 'librsvg-2.so.2')
    cairo = ctypes.CDLL(find_library('cairo') or 'libcairo.so.2')
    gobject = ctypes.CDLL(find_library('gobject-2.0') or 'libgobject-2.0.so.0')
    svg_library.rsvg_handle_new_from_data.argtypes = [ctypes.c_char_p, ctypes.c_size_t, ctypes.c_void_p]
    svg_library.rsvg_handle_new_from_data.restype = ctypes.c_void_p
    svg_library.rsvg_handle_render_cairo.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    svg_library.rsvg_handle_render_cairo.restype = ctypes.c_int
    cairo.cairo_image_surface_create.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_int]
    cairo.cairo_image_surface_create.restype = ctypes.c_void_p
    cairo.cairo_create.argtypes = [ctypes.c_void_p]
    cairo.cairo_create.restype = ctypes.c_void_p
    cairo.cairo_image_surface_get_data.argtypes = [ctypes.c_void_p]
    cairo.cairo_image_surface_get_data.restype = ctypes.c_void_p
    cairo.cairo_image_surface_get_stride.argtypes = [ctypes.c_void_p]
    cairo.cairo_image_surface_get_stride.restype = ctypes.c_int
    for library, name in [(cairo, 'cairo_surface_flush'), (cairo, 'cairo_destroy'),
                          (cairo, 'cairo_surface_destroy'), (gobject, 'g_object_unref')]:
        getattr(library, name).argtypes = [ctypes.c_void_p]

    return svg_library, cairo, gobject


def pixels(svg, width, height):
    svg_library, cairo, gobject = libraries()
    data = svg.encode()
    handle = svg_library.rsvg_handle_new_from_data(data, len(data), None)
    assert handle, 'Invalid preview SVG'
    surface = cairo.cairo_image_surface_create(0, width, height)
    context = cairo.cairo_create(surface)
    try:
        assert svg_library.rsvg_handle_render_cairo(handle, context), 'Preview rasterisation failed'
        cairo.cairo_surface_flush(surface)
        stride = cairo.cairo_image_surface_get_stride(surface)
        pixels = ctypes.string_at(cairo.cairo_image_surface_get_data(surface), stride * height)
        return pixels, stride
    finally:
        cairo.cairo_destroy(context)
        cairo.cairo_surface_destroy(surface)
        gobject.g_object_unref(handle)


def image(svg, width, height):
    from PIL import Image
    data, stride = pixels(svg, width, height)
    return Image.frombytes('RGBA', (width, height), data, 'raw', 'BGRA', stride).convert('RGB')
