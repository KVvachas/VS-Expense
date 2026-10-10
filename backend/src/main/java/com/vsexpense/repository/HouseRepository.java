package com.vsexpense.repository;

import com.vsexpense.entity.House;
import com.vsexpense.enums.HouseStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HouseRepository extends JpaRepository<House, Long> {
    List<House> findByStatus(HouseStatus status);
    List<House> findByStatusNot(HouseStatus status);

    @Query("SELECT h FROM House h WHERE LOWER(h.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(h.address) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<House> searchHouses(@Param("search") String search);
}
