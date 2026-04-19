// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * AhmadAbdulRehman_SupplyChain
 * Supply Chain Management DApp (Polygon)
 * Roles: Manufacturer -> Distributor -> Retailer -> Customer
 */
contract AhmadAbdulRehman_SupplyChain {
    enum Role {
        None,
        Manufacturer,
        Distributor,
        Retailer,
        Customer
    }

    enum Status {
        Manufactured,
        InTransit,
        Delivered
    }

    struct Product {
        uint256 id;
        string name;
        string description;
        address currentOwner;
        Role currentOwnerRole;
        Status status;
        bool exists;
    }

    struct HistoryItem {
        uint256 timestamp;
        address from;
        address to;
        Role fromRole;
        Role toRole;
        Status status;
        string note;
    }

    address public immutable owner;

    mapping(address => Role) public roles;
    mapping(uint256 => Product) private products;
    mapping(uint256 => HistoryItem[]) private history;

    uint256 private nextProductId = 1;

    event RoleAssigned(address indexed account, Role role);
    event ProductRegistered(uint256 indexed productId, string name, address indexed manufacturer);
    event ProductTransferred(
        uint256 indexed productId,
        address indexed from,
        address indexed to,
        Role fromRole,
        Role toRole,
        Status status,
        string note
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only contract owner");
        _;
    }

    modifier onlyRole(Role role) {
        require(roles[msg.sender] == role, "Invalid role");
        _;
    }

    modifier productExists(uint256 productId) {
        require(products[productId].exists, "Product not found");
        _;
    }

    constructor() {
        owner = msg.sender;
        roles[msg.sender] = Role.Manufacturer;
        emit RoleAssigned(msg.sender, Role.Manufacturer);
    }

    // Admin: assign a role to an address.
    function assignRole(address account, Role role) external onlyOwner {
        require(account != address(0), "Zero address");
        require(role != Role.None, "Role required");
        roles[account] = role;
        emit RoleAssigned(account, role);
    }

    function registerProduct(string calldata name, string calldata description)
        external
        onlyRole(Role.Manufacturer)
        returns (uint256 productId)
    {
        require(bytes(name).length > 0, "Name required");

        productId = nextProductId++;
        products[productId] = Product({
            id: productId,
            name: name,
            description: description,
            currentOwner: msg.sender,
            currentOwnerRole: Role.Manufacturer,
            status: Status.Manufactured,
            exists: true
        });

        history[productId].push(
            HistoryItem({
                timestamp: block.timestamp,
                from: address(0),
                to: msg.sender,
                fromRole: Role.None,
                toRole: Role.Manufacturer,
                status: Status.Manufactured,
                note: "Registered by manufacturer"
            })
        );

        emit ProductRegistered(productId, name, msg.sender);
        emit ProductTransferred(
            productId,
            address(0),
            msg.sender,
            Role.None,
            Role.Manufacturer,
            Status.Manufactured,
            "Registered by manufacturer"
        );
    }

    /// Transfer rules:
    /// Manufacturer -> Distributor -> Retailer -> Customer
    function transferProduct(uint256 productId, address to, string calldata note)
        external
        productExists(productId)
    {
        Product storage p = products[productId];
        require(p.currentOwner == msg.sender, "Not current owner");
        require(to != address(0), "Zero to");

        Role fromRole = roles[msg.sender];
        Role toRole = roles[to];

        require(fromRole != Role.None, "Sender has no role");
        require(toRole != Role.None, "Receiver has no role");

        // Enforce correct stage order
        if (fromRole == Role.Manufacturer) {
            require(toRole == Role.Distributor, "Must transfer to Distributor");
            p.status = Status.InTransit;
        } else if (fromRole == Role.Distributor) {
            require(toRole == Role.Retailer, "Must transfer to Retailer");
            p.status = Status.InTransit;
        } else if (fromRole == Role.Retailer) {
            require(toRole == Role.Customer, "Must transfer to Customer");
            p.status = Status.Delivered;
        } else {
            revert("Customers cannot transfer");
        }

        address from = p.currentOwner;
        p.currentOwner = to;
        p.currentOwnerRole = toRole;

        history[productId].push(
            HistoryItem({
                timestamp: block.timestamp,
                from: from,
                to: to,
                fromRole: fromRole,
                toRole: toRole,
                status: p.status,
                note: note
            })
        );

        emit ProductTransferred(productId, from, to, fromRole, toRole, p.status, note);
    }

    function getProduct(uint256 productId)
        external
        view
        productExists(productId)
        returns (Product memory)
    {
        return products[productId];
    }

    function getProductHistory(uint256 productId)
        external
        view
        productExists(productId)
        returns (HistoryItem[] memory)
    {
        return history[productId];
    }

    function getNextProductId() external view returns (uint256) {
        return nextProductId;
    }
}
