package com.vsexpense.repository;

import com.vsexpense.entity.Member;
import com.vsexpense.enums.MemberStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {
    List<Member> findByStatus(MemberStatus status);
    List<Member> findByRoomId(Long roomId);
    List<Member> findByRoomIdAndStatus(Long roomId, MemberStatus status);

    @Query("SELECT m FROM Member m LEFT JOIN FETCH m.room r LEFT JOIN FETCH r.house WHERE m.id = :id")
    Optional<Member> findByIdWithRoomAndHouse(@Param("id") Long id);

    @Query("SELECT m FROM Member m LEFT JOIN FETCH m.room r LEFT JOIN FETCH r.house WHERE " +
           "(:status IS NULL OR m.status = :status) AND " +
           "(:roomId IS NULL OR m.room.id = :roomId) AND " +
           "(:houseId IS NULL OR (m.room IS NOT NULL AND m.room.house.id = :houseId)) AND " +
           "(:search IS NULL OR LOWER(m.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR m.phone LIKE CONCAT('%', :search, '%') OR LOWER(m.email) LIKE LOWER(CONCAT('%', :search, '%')))")
    List<Member> searchMembers(@Param("status") MemberStatus status,
                               @Param("roomId") Long roomId,
                               @Param("houseId") Long houseId,
                               @Param("search") String search);

    @Query("SELECT m FROM Member m WHERE m.room.house.id = :houseId AND m.status = 'ACTIVE'")
    List<Member> findActiveMembersByHouseId(@Param("houseId") Long houseId);

    @Query("SELECT m FROM Member m WHERE m.id IN :ids")
    List<Member> findByIdsWithRoom(@Param("ids") List<Long> ids);
}
