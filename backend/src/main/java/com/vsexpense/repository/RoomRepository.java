package com.vsexpense.repository;

import com.vsexpense.entity.Room;
import com.vsexpense.enums.RoomStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByHouseId(Long houseId);
    List<Room> findByHouseIdAndStatus(Long houseId, RoomStatus status);
    boolean existsByHouseIdAndRoomNumberIgnoreCase(Long houseId, String roomNumber);
    Optional<Room> findByHouseIdAndRoomNumberIgnoreCase(Long houseId, String roomNumber);

    @Query("SELECT r FROM Room r JOIN FETCH r.house WHERE r.id = :id")
    Optional<Room> findByIdWithHouse(@Param("id") Long id);

    @Query("SELECT r FROM Room r JOIN FETCH r.house WHERE (:houseId IS NULL OR r.house.id = :houseId)")
    List<Room> findAllWithHouse(@Param("houseId") Long houseId);
}
