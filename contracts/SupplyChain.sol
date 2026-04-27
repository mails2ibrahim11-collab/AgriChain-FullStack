// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SupplyChain {
    struct Batch {
        string description;
        string status;
        address owner;
    }

    mapping(string => Batch) public batches;
    string[] public allBatchIds; 

    function registerBatch(string memory _id, string memory _description) public {
        batches[_id] = Batch(_description, "Registered", msg.sender);
        allBatchIds.push(_id); 
    }

    function getAllBatches() public view returns (string[] memory) {
        return allBatchIds;
    }

    function getBatchDetails(string memory _id) public view returns (string memory description, string memory status, address owner) {
        Batch storage b = batches[_id];
        return (b.description, b.status, b.owner);
    }

    function updateStatus(string memory _id, string memory _status) public {
        batches[_id].status = _status;
    }

    // THIS WAS MISSING:
    function transferOwnership(string memory _id, address _newOwner) public {
        batches[_id].owner = _newOwner;
    }
}