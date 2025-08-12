// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title CredifyCertificate
 * @dev NFT contract for academic credentials with verification capabilities
 * @author Credify Team
 */
contract CredifyCertificate is ERC721, ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;

    // Token ID counter
    Counters.Counter private _tokenIdCounter;

    // Certificate data structure
    struct Certificate {
        string ipfsURI;           // IPFS URI for certificate metadata
        bytes32 certificateHash;  // Cryptographic hash of certificate
        address issuer;           // University wallet that issued the certificate
        uint256 issuedAt;         // Timestamp when certificate was issued
        string studentEmailHash;  // Hashed student email for privacy
        bool exists;              // Flag to check if certificate exists
    }

    // Mappings
    mapping(uint256 => Certificate) public certificates;
    mapping(bytes32 => uint256) public hashToTokenId;
    mapping(address => bool) public authorizedIssuers;

    // Events
    event CertificateMinted(
        uint256 indexed tokenId,
        address indexed issuer,
        address indexed to,
        bytes32 certificateHash,
        string ipfsURI
    );

    event IssuerAuthorized(address indexed issuer, bool authorized);

    // Modifiers
    modifier onlyAuthorizedIssuer() {
        require(authorizedIssuers[msg.sender], "Not an authorized issuer");
        _;
    }

    modifier certificateExists(uint256 tokenId) {
        require(certificates[tokenId].exists, "Certificate does not exist");
        _;
    }

    constructor(address initialOwner) 
        ERC721("Credify Academic Certificate", "CREDIFY") 
        Ownable(initialOwner) 
    {
        // Start token IDs at 1
        _tokenIdCounter.increment();
    }

    /**
     * @dev Mint a new certificate NFT
     * @param to Address to mint the certificate to (student)
     * @param ipfsURI IPFS URI containing certificate metadata
     * @param certificateHash Cryptographic hash of the certificate
     * @param studentEmailHash Hashed student email for privacy
     * @return tokenId The ID of the newly minted token
     */
    function mintCertificate(
        address to,
        string memory ipfsURI,
        bytes32 certificateHash,
        string memory studentEmailHash
    ) external onlyAuthorizedIssuer returns (uint256) {
        require(to != address(0), "Cannot mint to zero address");
        require(bytes(ipfsURI).length > 0, "IPFS URI cannot be empty");
        require(certificateHash != bytes32(0), "Certificate hash cannot be empty");
        require(hashToTokenId[certificateHash] == 0, "Certificate hash already exists");

        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();

        // Create certificate record
        certificates[tokenId] = Certificate({
            ipfsURI: ipfsURI,
            certificateHash: certificateHash,
            issuer: msg.sender,
            issuedAt: block.timestamp,
            studentEmailHash: studentEmailHash,
            exists: true
        });

        // Map hash to token ID for verification
        hashToTokenId[certificateHash] = tokenId;

        // Mint the NFT
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, ipfsURI);

        emit CertificateMinted(tokenId, msg.sender, to, certificateHash, ipfsURI);

        return tokenId;
    }

    /**
     * @dev Verify a certificate by its hash
     * @param hash The certificate hash to verify
     * @return tokenId The token ID of the certificate
     * @return issuer The address that issued the certificate
     * @return ipfsURI The IPFS URI of the certificate
     * @return issuedAt The timestamp when the certificate was issued
     * @return exists Whether the certificate exists
     */
    function verifyCertificateByHash(bytes32 hash) 
        external 
        view 
        returns (
            uint256 tokenId,
            address issuer,
            string memory ipfsURI,
            uint256 issuedAt,
            bool exists
        ) 
    {
        tokenId = hashToTokenId[hash];
        
        if (tokenId == 0) {
            return (0, address(0), "", 0, false);
        }

        Certificate memory cert = certificates[tokenId];
        return (
            tokenId,
            cert.issuer,
            cert.ipfsURI,
            cert.issuedAt,
            cert.exists
        );
    }

    /**
     * @dev Get certificate details by token ID
     * @param tokenId The token ID to query
     * @return Certificate struct containing all certificate data
     */
    function getCertificate(uint256 tokenId) 
        external 
        view 
        certificateExists(tokenId)
        returns (Certificate memory) 
    {
        return certificates[tokenId];
    }

    /**
     * @dev Add an authorized issuer (university)
     * @param issuer Address to authorize as an issuer
     */
    function addAuthorizedIssuer(address issuer) external onlyOwner {
        require(issuer != address(0), "Cannot authorize zero address");
        authorizedIssuers[issuer] = true;
        emit IssuerAuthorized(issuer, true);
    }

    /**
     * @dev Remove an authorized issuer
     * @param issuer Address to remove from authorized issuers
     */
    function removeAuthorizedIssuer(address issuer) external onlyOwner {
        authorizedIssuers[issuer] = false;
        emit IssuerAuthorized(issuer, false);
    }

    /**
     * @dev Check if an address is an authorized issuer
     * @param issuer Address to check
     * @return bool Whether the address is authorized
     */
    function isAuthorizedIssuer(address issuer) external view returns (bool) {
        return authorizedIssuers[issuer];
    }

    /**
     * @dev Get the total number of certificates minted
     * @return uint256 Total supply of certificates
     */
    function totalSupply() external view returns (uint256) {
        return _tokenIdCounter.current() - 1;
    }

    /**
     * @dev Get certificates issued by a specific issuer
     * @param issuer The issuer address to query
     * @param offset Starting index for pagination
     * @param limit Maximum number of results to return
     * @return tokenIds Array of token IDs issued by the issuer
     */
    function getCertificatesByIssuer(
        address issuer,
        uint256 offset,
        uint256 limit
    ) external view returns (uint256[] memory tokenIds) {
        require(limit > 0 && limit <= 100, "Invalid limit");
        
        uint256 totalTokens = _tokenIdCounter.current() - 1;
        uint256[] memory tempTokenIds = new uint256[](limit);
        uint256 count = 0;
        uint256 currentIndex = 0;

        for (uint256 i = 1; i <= totalTokens && count < limit; i++) {
            if (certificates[i].exists && certificates[i].issuer == issuer) {
                if (currentIndex >= offset) {
                    tempTokenIds[count] = i;
                    count++;
                }
                currentIndex++;
            }
        }

        // Create result array with exact size
        tokenIds = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            tokenIds[i] = tempTokenIds[i];
        }

        return tokenIds;
    }

    /**
     * @dev Override required by Solidity for multiple inheritance
     */
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    /**
     * @dev Override required by Solidity for multiple inheritance
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    /**
     * @dev Disable token transfers to maintain certificate integrity
     * Certificates should not be transferable once issued
     */
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal override {
        // Allow minting (from == address(0)) but prevent transfers
        require(from == address(0), "Certificates are non-transferable");
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }

    /**
     * @dev Emergency function to pause/unpause the contract
     * In case of security issues or upgrades
     */
    bool public paused = false;

    modifier whenNotPaused() {
        require(!paused, "Contract is paused");
        _;
    }

    function setPaused(bool _paused) external onlyOwner {
        paused = _paused;
    }

    /**
     * @dev Override mint function to include pause check
     */
    function _safeMint(address to, uint256 tokenId) internal override whenNotPaused {
        super._safeMint(to, tokenId);
    }
}