function storeManagerMiddleware(req, res, next) {
    if (req.user.is_store_manager !== true) {
        return res.status(403).json({
            error: 'Access denied'
        });
    }

    next();
}

exports.storeManagerMiddleware = storeManagerMiddleware;