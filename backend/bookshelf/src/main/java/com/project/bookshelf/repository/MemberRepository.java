package com.project.bookshelf.repository;

import com.project.bookshelf.Entity.Member;
import com.project.bookshelf.Entity.MemberStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {
    
    Optional<Member> findByEmail(String email);
    
    Optional<Member> findByMemberCode(String memberCode);
    
    boolean existsByEmail(String email);
    
    boolean existsByMemberCode(String memberCode);
    
    List<Member> findByStatus(MemberStatus status);
    
    List<Member> findByNameContainingIgnoreCase(String name);
}